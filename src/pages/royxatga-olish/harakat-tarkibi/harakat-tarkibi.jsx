import GoBack from "@/components/GoBack";
import Loading from "@/components/loading/loading";
import {
  useAddtarkibMutation,
  useGetDepQuery,
  useGetharakatQuery,
  useLazyExportExcelhQuery,
  useLazyExportPdfhQuery,
  useUpdateHarakatMutation,
} from "@/services/api";
import {
  CloseOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeFilled,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import {
  Button,
  DatePicker,
  Empty,
  Form,
  Image,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tooltip,
  Upload,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useLanguage } from "@/context/language-context";

export default function Harakattarkibi() {
  const { t } = useLanguage();
  const [form] = Form.useForm();
  const [search, setSearch] = useState("");

  const [isEditModal, setIsEditModal] = useState(false);
  const [editingDepo, setEditingDepo] = useState(null); // tahrir qilinayotgan depo
  const [formEdit] = Form.useForm();
  const [isAddModal, SetIsAddModal] = useState(false);
  const [formAdd] = Form.useForm();
  const { Option } = Select;

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });

  //get
  const { data, isLoading, isError, error } = useGetharakatQuery({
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
  const [addtarkib, { isLoading: load, error: errr }] = useAddtarkibMutation();
  const [updateDepo, { isLoading: loadders }] = useUpdateHarakatMutation();
  const { data: dataDepo } = useGetDepQuery();
  const [triggerExport, { isFetching }] = useLazyExportExcelhQuery();
  const [exportPDF, { isFetching: ehtihoyFetching }] = useLazyExportPdfhQuery();
  const handleExport = async () => {
    const blob = await triggerExport().unwrap();

    // Faylni yuklash
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "harakat_tarkibi.xlsx"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handlepdf = async () => {
    const blob = await exportPDF().unwrap();

    // Faylni yuklash
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "harakat_tarkibi.pdf"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleSubmit = async (values) => {
    const formData = new FormData();
    formData.append("depo_id", values.depo_id);
    if (values.ishga_tushgan_vaqti) {
      formData.append(
        "ishga_tushgan_vaqti",
        values.ishga_tushgan_vaqti.format("YYYY") // yoki "DD-MM-YYYY"
      );
    }
    formData.append("turi", values.turi);
    formData.append("tarkib_raqami", values.tarkib_raqami);
    formData.append("eksplutatsiya_vaqti", values.eksplutatsiya_vaqti);

    if (values.image && values.image[0]) {
      const file = values.image[0].originFileObj;
      formData.append("image", file, file.name);
    }

    try {
      await addtarkib(formData).unwrap();
      toast.success(t("harakatTarkibiPage.toasts.addSuccess"));
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      toast.error(t("harakatTarkibiPage.toasts.addError"));
      console.log(err);
    }
  };
  if (isLoading || load || loadders) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }
  if (errr) {
    toast.error(errr);
  }
  if (isError) {
    console.log("Xato obyekt:", error);
  }
  const handleAdd = () => {
    SetIsAddModal(true);
  };
  const handleEdit = (depo) => {
    setEditingDepo(depo);
    formEdit.setFieldsValue({
      depo_id: depo.depo_id,
      ishga_tushgan_vaqti: depo.ishga_tushgan_vaqti
        ? dayjs(depo.ishga_tushgan_vaqti) // format bermaslik kerak!
        : null,
      eksplutatsiya_vaqti: depo.eksplutatsiya_vaqti
        ? dayjs(depo.eksplutatsiya_vaqti)
        : null,
      guruhi: depo.guruhi,
      turi: depo.turi,
      tarkib_raqami: depo.tarkib_raqami,
      image: depo.image ? [{ url: depo.image }] : [],
    });
    setIsEditModal(true);
  };

  const getStatusLabel = (status) => {
    if (status === "Nosozlikda") return t("depoHarakat.status.defect");
    if (status === "Soz_holatda") return t("depoHarakat.status.operational");
    if (status === "Texnik_korikda") return t("depoHarakat.status.inspection");
    return "-";
  };
  const columns = [
    {
      title: t("harakatTarkibiPage.columns.index"),
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => <strong>{index + 1}</strong>,
    },
    {
      title: t("harakatTarkibiPage.columns.depotName"),
      key: "depo",
      width: 150,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Image
            src={record.image}
            width={50}
            height={50}
            className="rounded-[50%]"
          />
          <div>
            <div className="font-medium">{record.depo}</div>
          </div>
        </div>
      ),
      sorter: (a, b) =>
        `${a.depo} ${a.depo}`.localeCompare(`${b.depo} ${b.depo}`),
    },
    {
      title: t("harakatTarkibiPage.columns.type"),
      dataIndex: "turi",
      key: "turi",
      width: 150,
      filters: [...new Set(data?.results?.map((item) => item.guruhi))].map(
        (g) => ({
          text: g,
          value: g,
        })
      ),
      onFilter: (value, record) => record.guruhi === value,
    },
    {
      title: t("harakatTarkibiPage.columns.stockNumber"),
      dataIndex: "tarkib_raqami",
      key: "tarkib_raqami",
      width: 200,
    },
    {
      title: t("harakatTarkibiPage.columns.startYear"),
      dataIndex: "ishga_tushgan_vaqti",
      key: "ishga_tushgan_vaqti",
      width: 150,
      render: (text) => {
        const date = new Date(text);
        return date.getFullYear(); // faqat yil
      },
    },
    {
      title: t("harakatTarkibiPage.columns.operationalYear"),
      dataIndex: "eksplutatsiya_vaqti",
      key: "eksplutatsiya_vaqti",
      width: 150,
      render: (text) => {
        const date = new Date(text);
        return date.getFullYear(); // faqat yil
      },
    },
    {
      title: t("harakatTarkibiPage.columns.distance"),
      dataIndex: "total_kilometr",
      key: "total_kilometr",
      width: 150,
    },

    {
      title: t("harakatTarkibiPage.columns.status"),
      dataIndex: "holati",
      key: "holati",
      width: 150,
      render: (_, record) => (
        <span
          style={{
            backgroundColor:
              record.holati === "Nosozlikda"
                ? "#FEE2E2"
                : record.holati === "Soz_holatda"
                ? "#D1FAE5"
                : record.holati === "Texnik_korikda"
                ? "#FEF3C7"
                : "#E5E7EB", // default
            color:
              record.holati === "Nosozlikda"
                ? "#B91C1C"
                : record.holati === "Soz_holatda"
                ? "#065F46"
                : record.holati === "Texnik_korikda"
                ? "#78350F"
                : "#374151", // default
            padding: "2px 6px",
            borderRadius: "4px",
          }}
        >
          {getStatusLabel(record.holati)}{" "}
          {/* default */}
        </span>
      ),
    },

    {
      title: t("harakatTarkibiPage.columns.actions"),
      key: "actions",
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          {record.holati == "Texnik_korikda" ||
          record.holati == "Nosozlikda" ? (
            <Tooltip
              title={t("harakatTarkibiPage.tooltips.cannotEditWhenInStatus", {
                status: getStatusLabel(record.holati),
              })}
            >
              <Button
                danger
                type="text"
                icon={<CloseOutlined />}
                color="primary"
                onClick={() => {
                  toast.warning(
                    t("harakatTarkibiPage.tooltips.cannotEditWhenInStatus", {
                      status: getStatusLabel(record.holati),
                    })
                  );
                }}
              />
            </Tooltip>
          ) : (
            <Tooltip title={t("harakatTarkibiPage.buttons.editTooltip")}>
              <Button
                type="text"
                icon={<EditOutlined />}
                // onClick={() => handleEdit(record)}
                onClick={() => handleEdit(record)}
              />
            </Tooltip>
          )}
          {record.holati == "Texnik_korikda" ||
          record.holati == "Nosozlikda" ? (
            <Tooltip
              title={t(
                "harakatTarkibiPage.tooltips.cannotAddDistanceWhenInStatus",
                {
                  status: getStatusLabel(record.holati),
                }
              )}
            >
              <Button
                danger
                type="text"
                icon={<CloseOutlined />}
                color="primary"
                onClick={() => {
                  toast.warning(
                    t(
                      "harakatTarkibiPage.tooltips.cannotAddDistanceWhenInStatus",
                      {
                        status: getStatusLabel(record.holati),
                      }
                    )
                  );
                }}
              />
            </Tooltip>
          ) : (
            <Tooltip
              title={t("harakatTarkibiPage.buttons.addDistanceTooltip")}
            >
              <Link to={`KunlikYurish/${record.id}`}>
                <Button type="text" icon={<EyeFilled />} color="primary" />
              </Link>
            </Tooltip>
          )}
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
              {t("harakatTarkibiPage.pageTitle")}
            </h1>
          </div>
          <Input.Search
            placeholder={t("harakatTarkibiPage.searchPlaceholder")}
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
              {t("harakatTarkibiPage.exportPdf")}
            </Button>
            <Button
              variant="solid"
              color="green"
              icon={<DownloadOutlined />}
              loading={isFetching}
              onClick={handleExport}
            >
              {t("harakatTarkibiPage.exportExcel")}
            </Button>
            <Button
              variant="solid"
              color="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              {t("harakatTarkibiPage.addButton")}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <Table
            columns={columns}
            dataSource={data?.results?.map((item, index) => ({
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
        title={t("harakatTarkibiPage.modals.editTitle")}
        open={isEditModal}
        onCancel={() => {
          setIsEditModal(false);
          formEdit.resetFields(); // ❌ Modal yopilganda ham forma tozalanadi
        }}
        okText={t("harakatTarkibiPage.modals.save")}
        cancelText={t("harakatTarkibiPage.modals.cancel")}
        onOk={() => formEdit.submit()} // OK bosilganda form submit bo‘ladi
      >
        <Form
          form={formEdit}
          layout="vertical"
          onFinish={async (values) => {
            const formData = new FormData();
            formData.append("depo_id", values.depo_id);

            formData.append("ishga_tushgan_vaqti", values.ishga_tushgan_vaqti);

            formData.append("turi", values.turi);
            formData.append("tarkib_raqami", values.tarkib_raqami);
            formData.append("eksplutatsiya_vaqti", values.eksplutatsiya_vaqti);

            if (values.rasm && values.rasm[0]) {
              const file = values.rasm[0].originFileObj;
              formData.append("image", file, file.name);
            }
            formData.append("holati", values.holati);

            try {
              await updateDepo({ id: editingDepo.id, data: formData }).unwrap();
              toast.success(t("harakatTarkibiPage.toasts.editSuccess"));
              setIsEditModal(false);
              form.resetFields();
            } catch (err) {
              console.error(err);
              toast.error(t("harakatTarkibiPage.toasts.editError"));
            }
          }}
        >
          <Form.Item
            name="tarkib_raqami"
            label={t("harakatTarkibiPage.form.stockNumberLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.stockNumberRequiredEdit"),
              },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="depo_id"
            label={t("harakatTarkibiPage.form.depotLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.depotRequiredEdit"),
              },
            ]}
          >
            <Select placeholder={t("harakatTarkibiPage.form.depotSelectPlaceholderEdit")}>
              {dataDepo?.results?.map((item) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.depo_nomi}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="ishga_tushgan_vaqti"
            label={t("harakatTarkibiPage.form.startYearLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.startYearRequiredEdit"),
              },
            ]}
          >
            <DatePicker
              picker="year" // 🔹 faqat yil tanlash uchun
              style={{ width: "100%" }}
              format="YYYY"
            />
          </Form.Item>
          <Form.Item
            name="eksplutatsiya_vaqti"
            label={t("harakatTarkibiPage.form.operationalYearLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.operationalYearRequiredEdit"),
              },
            ]}
          >
            <DatePicker
              picker="year" // 🔹 faqat yil tanlash uchun
              style={{ width: "100%" }}
              format="YYYY"
            />
          </Form.Item>

          <Form.Item
            name="turi"
            label={t("harakatTarkibiPage.form.typeLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.typeRequiredEdit"),
              },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="rasm"
            label={t("harakatTarkibiPage.form.imageLabel")}
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
          >
            <Upload
              name="rasm"
              listType="picture"
              maxCount={1}
              beforeUpload={() => false}
            >
              <Button icon={<UploadOutlined />}>
                {t("harakatTarkibiPage.form.uploadButton")}
              </Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title={t("harakatTarkibiPage.modals.addTitle")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
        }}
        okText={t("harakatTarkibiPage.modals.save")}
        cancelText={t("harakatTarkibiPage.modals.cancel")}
        width={600}
        onOk={() => formAdd.submit()}
      >
        <Form form={formAdd} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="tarkib_raqami"
            label={t("harakatTarkibiPage.form.stockNumberLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.stockNumberRequiredAdd"),
              },
            ]}
          >
            <Input placeholder={t("harakatTarkibiPage.form.stockNumberPlaceholderAdd")} />
          </Form.Item>
          <Form.Item
            name="depo_id"
            label={t("harakatTarkibiPage.form.depotLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.depotRequiredAdd"),
              },
            ]}
          >
            <Select placeholder={t("harakatTarkibiPage.form.depotSelectPlaceholderAdd")}>
              {dataDepo?.results?.map((item) => {
                return (
                  <Option key={item.id} value={item.id}>
                    {item.depo_nomi}
                  </Option>
                );
              })}
            </Select>
          </Form.Item>

          <Form.Item
            name="ishga_tushgan_vaqti"
            label={t("harakatTarkibiPage.form.startYearLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.startYearRequiredAdd"),
              },
            ]}
          >
            <DatePicker
              picker="year" // 🔹 faqat yil tanlash uchun
              style={{ width: "100%" }}
              format="YYYY"
            />
          </Form.Item>
          <Form.Item
            name="eksplutatsiya_vaqti"
            label={t("harakatTarkibiPage.form.operationalYearLabel")}
            rules={[
              { required: true, message: t("harakatTarkibiPage.form.operationalYearRequiredAdd") },
            ]}
          >
            <DatePicker
              picker="year" // 🔹 faqat yil tanlash uchun
              style={{ width: "100%" }}
              format="YYYY"
            />
          </Form.Item>

          <Form.Item
            name="turi"
            label={t("harakatTarkibiPage.form.typeLabel")}
            rules={[
              {
                required: true,
                message: t("harakatTarkibiPage.form.typeRequiredAdd"),
              },
            ]}
          >
            <Input placeholder={t("harakatTarkibiPage.form.typePlaceholderAdd")} />
          </Form.Item>

          <Form.Item
            name="image"
            label={t("harakatTarkibiPage.form.imageLabel")}
            valuePropName="fileList"
            getValueFromEvent={(e) => (Array.isArray(e) ? e : e && e.fileList)}
          >
            <Upload
              name="image"
              listType="picture"
              maxCount={1}
              beforeUpload={() => false}
            >
              <Button icon={<UploadOutlined />}>
                {t("harakatTarkibiPage.form.uploadButton")}
              </Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
