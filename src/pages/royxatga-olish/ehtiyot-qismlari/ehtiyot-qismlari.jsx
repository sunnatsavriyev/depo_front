import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Tooltip,
  Empty,
  message,
  Select,
} from "antd";
import {
  EditOutlined,
  CalendarOutlined,
  PlusOutlined,
  EyeFilled,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useAddehtiyotMutation,
  useGetDepQuery,
  useGetehtiyotQuery,
  useUpdateehtiyotMutation,
} from "@/services/api";
import Loading from "@/components/loading/loading";
import { toast, Toaster } from "sonner";
import GoBack from "@/components/GoBack";
import { useLanguage } from "@/context/language-context";

export default function Ehtiyotqismlar() {
  const { t } = useLanguage();
  const [isEditModal, setIsEditModal] = useState(false);
  const [editingDepo, setEditingDepo] = useState(null); // tahrir qilinayotgan depo
  const [formEdit] = Form.useForm();
  const [isAddModal, SetIsAddModal] = useState(false);
  const [formAdd] = Form.useForm();
  const { Option } = Select;
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  //get
  const { data, isLoading, isError, error } = useGetehtiyotQuery({
    limit: pagination.pageSize,
    page: pagination.current,
    search,
  });

  // get depo
  const { data: dataDepo, isLoading: loadDepo } = useGetDepQuery();

  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data?.count }));
    }
  }, [data]);

  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };

  //post
  const [addtarkib, { isLoading: load }] = useAddehtiyotMutation();
  //edit
  const [updateDepo, { isLoading: loadders }] = useUpdateehtiyotMutation();

  const handleSubmit = async (values) => {
    const formData = new FormData();
    formData.append("ehtiyotqism_nomi", values.ehtiyotqism_nomi);
    formData.append("nomenklatura_raqami", values.nomenklatura_raqami);
    formData.append("birligi", values.birligi);
    formData.append("depo", values.depo);

    try {
      await addtarkib(formData).unwrap();
      toast.success(t("ehtiyotQismlar.toasts.addSuccess"));
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      toast.error(
        err?.data?.message ||
          err?.data?.ehtiyotqism_nomi ||
          t("ehtiyotQismlar.toasts.addError")
      );
    }
  };

  const handleDelete = async (tarkib) => {
    navigate(`details/${tarkib}`);
  };

  if (isLoading || load || loadders || loadDepo) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }

  if (isError) {
    toast.error(t("ehtiyotQismlar.toasts.addError"));
  }

  const handleAdd = () => {
    SetIsAddModal(true);
  };

  const handleEdit = (depo) => {
    setEditingDepo(depo);
    formEdit.setFieldsValue({
      ehtiyotqism_nomi: depo.ehtiyotqism_nomi,
      nomenklatura_raqami: depo.nomenklatura_raqami,
      birligi: depo.birligi,
      depo: depo.depo,
    });
    setIsEditModal(true);
  };

  const columns = [
    {
      title: t("ehtiyotQismlar.columns.index"),
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => <strong>{index + 1}</strong>,
    },
    {
      title: t("ehtiyotQismlar.columns.name"),
      key: "ehtiyotqism_nomi",
      dataIndex: "ehtiyotqism_nomi",
      width: 150,
    },
    {
      title: t("ehtiyotQismlar.columns.depotName"),
      dataIndex: "depo_nomi",
      key: "depo",
      width: 150,
    },
    {
      title: t("ehtiyotQismlar.columns.nomenclature"),
      dataIndex: "nomenklatura_raqami",
      key: "nomenklatura_raqami",
      width: 150,
    },
    {
      title: t("ehtiyotQismlar.columns.quantity"),
      // dataIndex: "birligi",
      key: "birligi",
      width: 150,
      filters: [...new Set(data?.results?.map((item) => item?.birligi))].map(
        (g) => ({
          text: g,
          value: g,
        })
      ),
      onFilter: (value, record) => record?.birligi === value,
      render: (_, record) => (
        <span
          style={{
            backgroundColor:
              record.birligi === "dona"
                ? "#FEE2E2" // red-100
                : record.birligi === "para"
                ? "#DBEAFE" // blue-100
                : record.birligi === "litr"
                ? "#CCFBF1" // teal-100
                : record.birligi === "metr"
                ? "#FFEDD5" // orange-100
                : "#F3F4F6", // gray-100 (default)

            color:
              record.birligi === "dona"
                ? "#B91C1C" // red-700
                : record.birligi === "para"
                ? "#1D4ED8" // blue-700
                : record.birligi === "litr"
                ? "#0F766E" // teal-700
                : record.birligi === "metr"
                ? "#9A3412" // orange-800
                : "#374151", // gray-700 (default)

            padding: "2px 6px",
            borderRadius: "6px",
            fontWeight: 500,
          }}
        >
          {record.jami_miqdor}{" "}
          {record.birligi === "dona"
            ? t("ehtiyotQismlar.units.dona")
            : record.birligi === "para"
            ? t("ehtiyotQismlar.units.para")
            : record.birligi === "litr"
            ? t("ehtiyotQismlar.units.litr")
            : record.birligi === "metr"
            ? t("ehtiyotQismlar.units.metr")
            : "-"}{" "}
        </span>
      ),
    },
    {
      title: t("ehtiyotQismlar.columns.creator"),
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
      title: t("ehtiyotQismlar.columns.createdAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 150,
      render: (date) => (
        <div className="flex items-center gap-2">
          <CalendarOutlined />
          <span>{dayjs(date).format("DD.MM.YYYY")}</span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("ehtiyotQismlar.columns.actions"),
      key: "actions",
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t("ehtiyotQismlar.tooltips.edit")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title={t("ehtiyotQismlar.tooltips.view")}>
            <Button
              type="text"
              icon={<EyeFilled />}
              onClick={() => handleDelete(record.id)}
              color="primary"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className=" bg-gray-50 min-h-screen">
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 w-full flex justify-between items-center">
          <div className="flex items-center gap-4 justify-center">
            <h1 className="text-3xl font-bold text-gray-900">
              {t("ehtiyotQismlar.pageTitle")}
            </h1>
          </div>
          <Input.Search
            placeholder={t("ehtiyotQismlar.searchPlaceholder")}
            allowClear
            onSearch={(value) => {
              setPagination((prev) => ({ ...prev, current: 1 })); // 1-sahifaga qaytamiz
              setSearch(value);
            }}
            style={{ width: 500 }}
          />
          <div className="flex justify-center items-center gap-5">
            <Button
              variant="solid"
              color="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              {t("ehtiyotQismlar.addButton")}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <Table
            columns={columns}
            dataSource={data.results.map((item, index) => ({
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

      {/* Edit Modal */}
      <Modal
        title={t("ehtiyotQismlar.modals.editTitle")}
        open={isEditModal}
        onCancel={() => setIsEditModal(false)}
        okText={t("ehtiyotQismlar.modals.save")}
        cancelText={t("ehtiyotQismlar.modals.cancel")}
        onOk={() => formEdit.submit()} // OK bosilganda form submit bo‘ladi
      >
        <Form
          form={formEdit}
          layout="vertical"
          onFinish={async (values) => {
            const formData = new FormData();
            formData.append("ehtiyotqism_nomi", values.ehtiyotqism_nomi);
            formData.append("nomenklatura_raqami", values.nomenklatura_raqami);
            formData.append("birligi", values.birligi);
            formData.append("depo", values.depo);
            try {
              await updateDepo({ id: editingDepo.id, data: formData }).unwrap();
              toast.success(t("ehtiyotQismlar.toasts.editSuccess"));
              setIsEditModal(false);
            } catch (err) {
              console.error(err);
              message.error(t("ehtiyotQismlar.toasts.editError"));
            }
          }}
        >
          <Form.Item
            name="ehtiyotqism_nomi"
            label={t("ehtiyotQismlar.form.nameLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.nameRequired") },
            ]}
          >
            <Input placeholder={t("ehtiyotQismlar.form.namePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="nomenklatura_raqami"
            label={t("ehtiyotQismlar.form.nomenclatureLabel")}
            rules={[
              {
                required: true,
                message: t("ehtiyotQismlar.form.nomenclatureRequired"),
              },
            ]}
          >
            <Input placeholder={t("ehtiyotQismlar.form.nomenclaturePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="birligi"
            label={t("ehtiyotQismlar.form.unitLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.unitSelectRequired") },
            ]}
          >
            <Select placeholder={t("ehtiyotQismlar.form.unitPlaceholder")}>
              <Option value="dona">{t("ehtiyotQismlar.units.dona")}</Option>
              <Option value="para">{t("ehtiyotQismlar.units.para")}</Option>
              <Option value="metr">{t("ehtiyotQismlar.units.metr")}</Option>
              <Option value="litr">{t("ehtiyotQismlar.units.litr")}</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="depo"
            label={t("ehtiyotQismlar.form.depotLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.depotRequired") },
            ]}
          >
            <Select placeholder={t("ehtiyotQismlar.form.depotPlaceholder")}>
              {dataDepo?.results?.map((item) => (
                <Option key={item.id} value={item.id}>
                  {item.depo_nomi}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={t("ehtiyotQismlar.modals.addTitle")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
        }}
        okText={t("ehtiyotQismlar.modals.save")}
        cancelText={t("ehtiyotQismlar.modals.cancel")}
        width={600}
        onOk={() => formAdd.submit()}
      >
        <Form form={formAdd} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="ehtiyotqism_nomi"
            label={t("ehtiyotQismlar.form.nameLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.nameRequired") },
            ]}
          >
            <Input placeholder={t("ehtiyotQismlar.form.namePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="nomenklatura_raqami"
            label={t("ehtiyotQismlar.form.nomenclatureLabel")}
            rules={[
              {
                required: true,
                message: t("ehtiyotQismlar.form.nomenclatureRequired"),
              },
            ]}
          >
            <Input placeholder={t("ehtiyotQismlar.form.nomenclaturePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="birligi"
            label={t("ehtiyotQismlar.form.unitLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.unitSelectRequired") },
            ]}
          >
            <Select placeholder={t("ehtiyotQismlar.form.unitPlaceholder")}>
              <Option value="dona">{t("ehtiyotQismlar.units.dona")}</Option>
              <Option value="para">{t("ehtiyotQismlar.units.para")}</Option>
              <Option value="metr">{t("ehtiyotQismlar.units.metr")}</Option>
              <Option value="litr">{t("ehtiyotQismlar.units.litr")}</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="depo"
            label={t("ehtiyotQismlar.form.depotLabel")}
            rules={[
              { required: true, message: t("ehtiyotQismlar.form.depotRequired") },
            ]}
          >
            <Select placeholder={t("ehtiyotQismlar.form.depotPlaceholder")}>
              {dataDepo?.results?.map((item) => (
                <Option key={item.id} value={item.id}>
                  {item.depo_nomi}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
