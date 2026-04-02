import GoBack from "@/components/GoBack";
import Loading from "@/components/loading/loading";
import {
  useAddtamirMutation,
  useDeletetamirMutation,
  useGettamirQuery,
  useLazyExportExceltQuery,
  useLazyExportPdftQuery,
  useUpdatetamirMutation,
} from "@/services/api";
import {
  CalendarOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Space,
  Table,
  Tooltip,
} from "antd";
import dayjs from "dayjs";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";
import { useLanguage } from "@/context/language-context";
export default function TamirlashTuri() {
  const { t } = useLanguage();
  const [isEditModal, setIsEditModal] = useState(false);
  const [editingDepo, setEditingDepo] = useState(null); // tahrir qilinayotgan depo
  const [formEdit] = Form.useForm();
  const [isAddModal, SetIsAddModal] = useState(false);
  const [formAdd] = Form.useForm();
  const { Option } = Select;
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const { data, isLoading, isError, error } = useGettamirQuery({
    limit: pagination.pageSize,
    page: pagination.current,
    search,
  });
  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data.count }));
    }
  }, [data]);
  const handleTableChange = (newPagination) => {
    setPagination((prev) => ({
      ...prev,
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    }));
  };
  const [addtarkib, { isLoading: load, error: errr }] = useAddtamirMutation();
  const [updateDepo, { isLoading: loadders }] = useUpdatetamirMutation();
  const [deleteDep, { isLoading: loadder }] = useDeletetamirMutation();
  const [triggerExport, { isFetching }] = useLazyExportExceltQuery();
  const [exportPDF, { isFetching: ehtihoyFetching }] = useLazyExportPdftQuery();
  const handleExport = async () => {
    const blob = await triggerExport().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Tamir_turi.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handlepdf = async () => {
    const blob = await exportPDF().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Tamir_turi.pdf"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleSubmit = async (values) => {
    const formData = new FormData();
    formData.append("tamir_nomi", values.tamir_nomi);
    formData.append("tamirlash_davri", values.tamirlash_davri);
    formData.append("tamirlanish_miqdori", values.tamirlanish_miqdori);
    formData.append("tamirlanish_vaqti", values.tamirlanish_vaqti);
    formData.append("tarkib_turi", values.tarkib_turi);
    formData.append("akt_check", values.akt_check);
    try {
      await addtarkib(formData).unwrap();
      toast.success(t("tamirlashTuri.toasts.addSuccess"));
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      console.error("Xato:", err);
      toast.error(t("tamirlashTuri.toasts.addError"));
    }
  };
  const handleDelete = async (tarkib) => {
    try {
      await deleteDep(tarkib.id).unwrap();
    } catch (err) {
      console.error(err);
      toast.error(t("tamirlashTuri.toasts.deleteError"));
    }
  };
  if (isLoading || load || loadders || loadder) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }
  const Vaqt_Choices = [
    { value: "soat", label: t("tamirlashTuri.timeChoices.soat") },
    { value: "kun", label: t("tamirlashTuri.timeChoices.kun") },
    { value: "oy", label: t("tamirlashTuri.timeChoices.oy") },
  ];
  if (errr) {
    toast.error(errr);
  }
  if (isError) {
    console.log("Xato obyekt:", error);

    return (
      <div>
        <h3>{t("tamirlashTuri.toasts.addError")}</h3>
        <pre>{JSON.stringify(error, null, 2)}</pre>
      </div>
    );
  }
  const handleAdd = () => {
    SetIsAddModal(true);
  };
  const handleEdit = (depo) => {
    setEditingDepo(depo);
    formEdit.setFieldsValue({
      tamir_nomi: depo.tamir_nomi,
      tamirlash_davri: depo.tamirlash_davri,
      tamirlanish_miqdori: depo.tamirlanish_miqdori,
      tamirlanish_vaqti: depo.tamirlanish_vaqti,
      tarkib_turi: depo.tarkib_turi,
      akt_check: depo.akt_check,
    });
    setIsEditModal(true);
  };
  const columns = [
    {
      title: t("tamirlashTuri.columns.id"),
      dataIndex: "id",
      key: "id",
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: t("tamirlashTuri.columns.name"),
      key: "tamir_nomi",
      dataIndex: "tamir_nomi",
      width: 100,
    },
    {
      title: t("tamirlashTuri.columns.stockType"),
      key: "tarkib_turi",
      width: 250,
      render: (_, record) => (
        <>{record.tarkib_turi ? record.tarkib_turi : "-"}</>
      ),
    },
    {
      title: t("tamirlashTuri.columns.duration"),
      dataIndex: "tamirlanish_miqdori",
      key: "tamirlanish_miqdori",
      width: 180,
      render: (_, record) => (
        <>
          {record.tamirlanish_miqdori} {record.tamirlanish_vaqti}
        </>
      ),
    },
    {
      title: t("tamirlashTuri.columns.period"),
      dataIndex: "tamirlash_davri",
      key: "tamirlash_davri",
      width: 150,
    },
    {
      title: t("tamirlashTuri.columns.aktStatus"),
      dataIndex: "akt_check",
      key: "akt_check",
      width: 180,
      render: (_, record) => (
        <>
          {record.akt_check ? (
            <span className="flex font-bold text-blue-500 items-center gap-2">
              {/* Qo'shiladi */}
              <Check className="text-blue-500" />
            </span>
          ) : (
            <span className="flex font-bold text-red-500 items-center gap-2">
              {/* Qo'shiladi */}
              <X className="text-red-500" />
            </span>
          )}
        </>
      ),
    },
    {
      title: t("tamirlashTuri.columns.creator"),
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
      title: t("tamirlashTuri.columns.createdAt"),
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
      title: t("tamirlashTuri.columns.actions"),
      key: "actions",
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t("tamirlashTuri.tooltips.edit")}>
            <Button
              type="text"
              icon={<EditOutlined />}
              // onClick={() => handleEdit(record)}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title={t("tamirlashTuri.tooltips.delete")}>
            <Button
              type="text"
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record)}
              danger
              disabled
            />
          </Tooltip>
        </Space>
      ),
    },
  ];
  return (
    <div className=" bg-gray-50 min-h-screen">
      <Toaster position="bottom-center" richColors />
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 w-full flex justify-between items-center">
          <div className="flex items-center gap-4 justify-center">
            <h1 className="text-3xl font-bold text-gray-900">
              {t("tamirlashTuri.pageTitle")}
            </h1>
          </div>
          <Input.Search
            placeholder={t("tamirlashTuri.searchPlaceholder")}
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
              color="volcano"
              icon={<DownloadOutlined />}
              loading={ehtihoyFetching}
              onClick={handlepdf}
            >
              {t("tamirlashTuri.exportPdf")}
            </Button>
            <Button
              variant="solid"
              color="green"
              icon={<DownloadOutlined />}
              loading={isFetching}
              onClick={handleExport}
            >
              {t("tamirlashTuri.exportExcel")}
            </Button>
            <Button
              variant="solid"
              color="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              {t("tamirlashTuri.addButton")}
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
        title={t("tamirlashTuri.modals.editTitle")}
        open={isEditModal}
        onCancel={() => setIsEditModal(false)}
        okText={t("tamirlashTuri.modals.save")}
        cancelText={t("tamirlashTuri.modals.cancel")}
        onOk={() => formEdit.submit()} // OK bosilganda form submit bo‘ladi
      >
        <Form
          form={formEdit}
          layout="vertical"
          onFinish={async (values) => {
            const formData = new FormData();
            formData.append("tamir_nomi", values.tamir_nomi);
            formData.append("tamirlash_davri", values.tamirlash_davri);
            formData.append("tamirlanish_miqdori", values.tamirlanish_miqdori);
            formData.append("tamirlanish_vaqti", values.tamirlanish_vaqti);
            formData.append("akt_check", values.akt_check);
            try {
              await updateDepo({ id: editingDepo.id, data: formData }).unwrap();
              toast.success(t("tamirlashTuri.toasts.editSuccess"));
              setIsEditModal(false);
            } catch (err) {
              console.error(err);
              toast.error(t("tamirlashTuri.toasts.editError"));
            }
          }}
        >
          <Form.Item
            name="tamir_nomi"
            label={t("tamirlashTuri.form.nameLabel")}
            rules={[
              { required: true, message: t("tamirlashTuri.form.nameRequired") },
            ]}
          >
            <Input placeholder={t("tamirlashTuri.form.editNamePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="tamirlash_davri"
            label={t("tamirlashTuri.form.periodLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.periodRequired"),
              },
            ]}
          >
            <Input placeholder={t("tamirlashTuri.form.periodPlaceholder")} />
          </Form.Item>

          <Form.Item
            name="tamirlanish_miqdori"
            label={t("tamirlashTuri.form.durationAmountLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.durationAmountRequired"),
              },
            ]}
          >
            <InputNumber
              min={1}
              style={{ width: "100%" }}
              placeholder={t("tamirlashTuri.form.durationAmountPlaceholder")}
            />
          </Form.Item>

          <Form.Item
            name="tamirlanish_vaqti"
            label={t("tamirlashTuri.form.durationUnitLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.durationUnitRequired"),
              },
            ]}
          >
            <Select placeholder={t("tamirlashTuri.form.durationUnitPlaceholder")}>
              {Vaqt_Choices.map((item) => (
                <Option key={item.value} value={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="tarkib_turi"
            label={t("tamirlashTuri.form.stockTypeLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.stockTypeRequired"),
              },
            ]}
          >
            <Select placeholder={t("tamirlashTuri.form.stockTypePlaceholder")}>
              <Option value="Moskva(81-765,766,767)">
                Moskva(81 - 765, 766, 767)
              </Option>
              <Option value={"81-714,714.5,717,717.5,718,719 (Tisu)"}>
                81-714,714.5,717,717.5,718,719 (Tisu)
              </Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="akt_check"
            label={t("tamirlashTuri.form.aktLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.aktRequired"),
              },
            ]}
          >
            <Radio.Group>
              <Radio value={true}>{t("tamirlashTuri.form.aktYes")}</Radio>
              <Radio value={false}>{t("tamirlashTuri.form.aktNo")}</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
      {/* View Modal */}
      <Modal
        title={t("tamirlashTuri.modals.addTitle")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
        }}
        okText={t("tamirlashTuri.modals.save")}
        cancelText={t("tamirlashTuri.modals.cancel")}
        width={600}
        onOk={() => formAdd.submit()}
      >
        <Form form={formAdd} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="tamir_nomi"
            label={t("tamirlashTuri.form.nameLabel")}
            rules={[
              { required: true, message: t("tamirlashTuri.form.nameRequired") },
            ]}
          >
            <Input placeholder={t("tamirlashTuri.form.editNamePlaceholder")} />
          </Form.Item>

          <Form.Item
            name="tamirlash_davri"
            label={t("tamirlashTuri.form.periodLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.periodRequired"),
              },
            ]}
          >
            <Input placeholder={t("tamirlashTuri.form.periodPlaceholder")} />
          </Form.Item>

          <Form.Item
            name="tamirlanish_miqdori"
            label={t("tamirlashTuri.form.durationAmountLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.durationAmountRequired"),
              },
            ]}
          >
            <InputNumber
              min={1}
              style={{ width: "100%" }}
              placeholder={t("tamirlashTuri.form.durationAmountPlaceholder")}
            />
          </Form.Item>

          <Form.Item
            name="tamirlanish_vaqti"
            label={t("tamirlashTuri.form.durationUnitLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.durationUnitRequired"),
              },
            ]}
          >
            <Select placeholder={t("tamirlashTuri.form.durationUnitPlaceholder")}>
              {Vaqt_Choices.map((item) => (
                <Option key={item.value} value={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="tarkib_turi"
            label={t("tamirlashTuri.form.stockTypeLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.stockTypeRequired"),
              },
            ]}
          >
            <Select placeholder={t("tamirlashTuri.form.stockTypePlaceholder")}>
              <Option value="Moskva(81-765,766,767)">
                Moskva(81 - 765, 766, 767)
              </Option>
              <Option value={"81-714,714.5,717,717.5,718,719 (Tisu)"}>
                81-714,714.5,717,717.5,718,719 (Tisu)
              </Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="akt_check"
            label={t("tamirlashTuri.form.aktLabel")}
            rules={[
              {
                required: true,
                message: t("tamirlashTuri.form.aktRequired"),
              },
            ]}
          >
            <Radio.Group>
              <Radio value={true}>{t("tamirlashTuri.form.aktYes")}</Radio>
              <Radio value={false}>{t("tamirlashTuri.form.aktNo")}</Radio>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
