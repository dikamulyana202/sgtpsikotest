"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  Table,
  Pagination,
  Input,
  Space,
  Typography,
  Modal,
  Form,
  Button,
  message,
} from "antd";
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Title } = Typography;
const { TextArea } = Input;

interface Product {
  product_id: string;
  product_title: string;
  product_price: number;
  product_description?: string;
  product_image?: string;
  product_category?: string;
  created_timestamp: string;
  updated_timestamp: string;
}

export default function ProductsPage() {
  //  data products
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  // search dan pagination
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);

  // Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  //auth
  const router = useRouter();
  const { user, logout, getToken } = useAuth();

  // fetching api
  const getProducts = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const response = await axios.get("/api/products", {
        params: {
          page: currentPage,
          limit: pageSize,
          search: searchText,
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(response.data.data);
      setTotal(response.data.pagination.total);
    } catch (error) {
      message.error("Gagal mengambil data produk");
    }
    setLoading(false);
  }, [currentPage, pageSize, searchText, getToken]);

  // redirect ke login jika tidak ada user
  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  // initial fetch
  useEffect(() => {
    getProducts();
  }, [getProducts]);

  if (!user) return null;

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    editForm.setFieldsValue({
      product_title: product.product_title,
      product_price: product.product_price,
      product_description: product.product_description,
      product_category: product.product_category,
      product_image: product.product_image,
    });
    setShowEditModal(true);
  };

  const handleCreate = async (values: any) => {
    setLoading(true);
    try {
      const token = await getToken();
      await axios.post("/api/product", values, {
        headers: { Authorization: `Bearer ${token}` },
      });
      message.success("Produk berhasil dibuat");
      setShowCreateModal(false);
      createForm.resetFields();
      getProducts();
    } catch (error) {
      message.error("Gagal membuat produk");
      console.error(error);
    }
    setLoading(false);
  };

  const handleEdit = async (values: any) => {
    setLoading(true);
    try {
      const token = await getToken();
      await axios.put(
        "/api/product",
        {
          product_id: selectedProduct?.product_id,
          ...values,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      message.success("Produk berhasil diupdate");
      setShowEditModal(false);
      getProducts();
    } catch (error) {
      message.error("Gagal mengupdate produk");
      console.error(error);
    }
    setLoading(false);
  };

  const deleteProduct = (productId: string) => {
    message.info(
      "karena dibackend tidak ada api untuk delete, jadi saya hanya buat uinya saja"
    );
  };

  // Handle perubahan search dengan debounce
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
    setCurrentPage(1);
  };

  // Handle perubahan pagination
  const handlePageChange = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  // Kolom-kolom untuk table
  const tableColumns = [
    {
      title: "Product Title",
      dataIndex: "product_title",
      key: "product_title",
    },
    {
      title: "Price",
      dataIndex: "product_price",
      key: "product_price",
      render: (price: number) => {
        return "$ " + price.toLocaleString("en-US");
      },
    },
    {
      title: "Category",
      dataIndex: "product_category",
      key: "product_category",
      render: (category: string) => category || "-",
    },
    {
      title: "Description",
      dataIndex: "product_description",
      key: "product_description",
      render: (desc: string) => {
        if (!desc) return "-";
        if (desc.length > 80) {
          return desc.substring(0, 80) + "...";
        }
        return desc;
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (record: Product) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            Edit
          </Button>
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => deleteProduct(record.product_id)}
          >
            Delete
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "24px",
        }}
      >
        <Title level={2}>Product Management</Title>
        <Space>
          <span>Welcome, {user?.email}</span>
          <Button
            icon={<LogoutOutlined />}
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
          >
            Logout
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => setShowCreateModal(true)}
          >
            Create Product
          </Button>
        </Space>
      </div>

      {/* Search Box */}
      <Input
        placeholder="Cari produk..."
        prefix={<SearchOutlined />}
        size="large"
        value={searchText}
        onChange={handleSearchChange}
        style={{ width: "400px", marginBottom: "24px" }}
      />

      {/* Table */}
      <Table
        columns={tableColumns}
        dataSource={products}
        rowKey="product_id"
        loading={loading}
        pagination={false}
        style={{ marginBottom: "16px" }}
      />

      {/* Pagination */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={total}
          showSizeChanger
          showTotal={(total) => `Total ${total} produk`}
          onChange={handlePageChange}
        />
      </div>

      {/* Modal Create */}
      <Modal
        title="Create New Product"
        open={showCreateModal}
        onCancel={() => {
          setShowCreateModal(false);
          createForm.resetFields();
        }}
        footer={null}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item
            label="Product Title"
            name="product_title"
            rules={[{ required: true, message: "Title wajib diisi!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Price"
            name="product_price"
            rules={[{ required: true, message: "Price wajib diisi!" }]}
          >
            <Input type="number" min={0} />
          </Form.Item>

          <Form.Item label="Category" name="product_category">
            <Input />
          </Form.Item>

          <Form.Item label="Description" name="product_description">
            <TextArea rows={4} />
          </Form.Item>

          <Form.Item label="Image URL" name="product_image">
            <Input />
          </Form.Item>

          <div style={{ textAlign: "right" }}>
            <Space>
              <Button onClick={() => setShowCreateModal(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Create
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Modal Edit */}
      <Modal
        title="Edit Product"
        open={showEditModal}
        onCancel={() => {
          setShowEditModal(false);
        }}
        footer={null}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Form.Item
            label="Product Title"
            name="product_title"
            rules={[{ required: true, message: "Title wajib diisi!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Price"
            name="product_price"
            rules={[{ required: true, message: "Price wajib diisi!" }]}
          >
            <Input type="number" min={0} />
          </Form.Item>

          <Form.Item label="Category" name="product_category">
            <Input />
          </Form.Item>

          <Form.Item label="Description" name="product_description">
            <TextArea rows={4} />
          </Form.Item>

          <Form.Item label="Image URL" name="product_image">
            <Input />
          </Form.Item>

          <div style={{ textAlign: "right" }}>
            <Space>
              <Button onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Update
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
