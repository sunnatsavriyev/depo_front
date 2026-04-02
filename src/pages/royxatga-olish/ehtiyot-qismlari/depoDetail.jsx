import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Empty,
  DatePicker,
} from "antd";
import { CalendarOutlined, PlusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useAddEhtiyotFetailMutation,
  useGetDetailehtiyotqismQuery,
} from "@/services/api";
import Loading from "@/components/loading/loading";
import { toast, Toaster } from "sonner";
import GoBack from "@/components/GoBack";
import { useLanguage } from "@/context/language-context";

export default function EhtiyotDetail() {
  const { t } = useLanguage();
  const [isAddModal, SetIsAddModal] = useState(false);
  const [formAdd] = Form.useForm();
  const { id } = useParams();
  const { RangePicker } = DatePicker;

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  //   get ehtiyot qism details
  const { data, isLoading } = useGetDetailehtiyotqismQuery({
    limit: pagination.pageSize,
    page: pagination.current,
    id,
  });

  const [addEhtiyotFetail, { isLoading: load, error: errr }] =
    useAddEhtiyotFetailMutation();

  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data?.count }));
    }
  }, [data]);

  if (isLoading || load) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }

  if (errr) {
    toast.error(errr?.data?.message);
  }
  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();
    formData.append("miqdor", values.miqdor);
    try {
      if (values.miqdor > 0) {
        await addEhtiyotFetail({ id, formData }).unwrap();
        toast.success(t("ehtiyotQismDetail.toasts.addSuccess"));
      } else {
        toast.warning(t("ehtiyotQismDetail.toasts.warning"));
      }
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      toast.error(err?.data?.message || t("ehtiyotQismDetail.toasts.addError"));
    }
  };

  const handeModal = () => {
    SetIsAddModal(true);
  };

  const columns = [
    {
      title: t("ehtiyotQismDetail.columns.id"),
      dataIndex: "id",
      key: "id",
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: t("ehtiyotQismDetail.columns.quantity"),
      // dataIndex: "miqdor",
      key: "nomenklatura_raqami",
      width: 150,
      render: (_, record) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <span>
              {record.miqdor} {data.birligi}
            </span>
          </div>
        </div>
      ),
    },
    {
      title: t("ehtiyotQismDetail.columns.creator"),
      key: "created_by",
      width: 100,
      render: (_, record) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <span>{record.created_by}</span>
          </div>
        </div>
      ),
    },
    {
      title: t("ehtiyotQismDetail.columns.createdAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 200,
      render: (date) => (
        <div className="flex items-center gap-2">
          <CalendarOutlined />
          <span>{dayjs(date).format("DD.MM.YYYY HH:mm")}</span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),

      // Sana filter
      filterDropdown: ({
        setSelectedKeys,
        selectedKeys,
        confirm,
        clearFilters,
      }) => (
        <div style={{ padding: 8 }}>
          <RangePicker
            value={selectedKeys[0] || []}
            onChange={(dates) => {
              setSelectedKeys(dates ? [dates] : []);
            }}
            format="DD.MM.YYYY"
          />
          <div className="flex justify-end gap-2 mt-2">
            <a
              onClick={() => {
                confirm(); // filterni qo‘llash
              }}
            >
              {t("ehtiyotQismDetail.filter.search")}
            </a>
            <a
              onClick={() => {
                clearFilters();
                confirm();
              }}
            >
              {t("ehtiyotQismDetail.filter.clear")}
            </a>
          </div>
        </div>
      ),
      onFilter: (value, record) => {
        const [start, end] = value;
        const recordDate = dayjs(record.created_at);
        return (
          recordDate.isAfter(start, "day") && recordDate.isBefore(end, "day")
        );
      },
    },
  ];

  return (
    <div className=" bg-gray-50 min-h-screen">
      <Toaster position="top-center" />
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 w-full flex justify-between items-center">
          <div className="flex items-center gap-4 justify-center">
            <GoBack />
            <h1 className="text-3xl font-bold text-gray-900">
              {t("ehtiyotQismDetail.pageTitle")} {data.ehtiyotqism_nomi}
            </h1>
          </div>
          <Button
            variant="solid"
            color="primary"
            icon={<PlusOutlined />}
            onClick={handeModal}
          >
            {t("ehtiyotQismDetail.addButton")}
          </Button>
        </div>

        <div className="p-6">
          <Table
            columns={columns}
            dataSource={data.history.map((item, index) => ({
              ...item,
              key: item.id || index, // id bo‘lsa id, bo‘lmasa indexdan foydalanamiz
            }))}
            loading={isLoading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              pageSizeOptions: ["5", "10", "20", "50"],
              showTotal: (total, range) =>
                t("common.pagination.showTotal", {
                  from: range[0],
                  to: range[1],
                  total,
                }),
            }}
            onChange={handleTableChange}
            scroll={{ x: 1200 }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <div className="text-center py-8">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {t("common.emptyTitle")}
                      </h3>
                      <p className="text-gray-500">
                        {t("common.emptyDescription")}
                      </p>
                    </div>
                  }
                />
              ),
            }}
            className="border border-gray-200 rounded-lg"
          />
        </div>
      </div>

      {/* View Modal */}
      <Modal
        title={t("ehtiyotQismDetail.modal.title")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
        }}
        okText={t("ehtiyotQismDetail.modal.save")}
        cancelText={t("ehtiyotQismDetail.modal.cancel")}
        width={600}
        onOk={() => formAdd.submit()}
      >
        <Form form={formAdd} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="miqdor"
            label={t("ehtiyotQismDetail.form.quantityLabel")}
            rules={[
              {
                required: true,
                message: t("ehtiyotQismDetail.form.quantityRequired"),
              },
            ]}
          >
            <Input placeholder={t("ehtiyotQismDetail.form.quantityPlaceholder")} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
