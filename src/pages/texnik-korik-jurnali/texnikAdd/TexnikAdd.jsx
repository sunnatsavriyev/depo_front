import GoBack from "@/components/GoBack";
import Loading from "@/components/loading/loading";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useAddTexnikMutation,
  useGetehtiyotQuery,
  useGetharakatQuery,
  useGettamirQuery,
  useGetTexnikAddQuery,
  useLazyExportExcelTexnikQuery,
  useLazyExportPdftTexnikQuery,
  useTexnikHOlatStatistikQuery,
} from "@/services/api";
import {
  CalendarOutlined,
  DownloadOutlined,
  EyeFilled,
  PlusOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tooltip,
  Upload,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useLanguage } from "@/context/language-context";
export default function TexnikAdd() {
  const { t } = useLanguage();
  const [tamirdatas, setTamirDatas] = useState(null);
  const [formAdd] = Form.useForm();
  const [yakunlashChecked, setYakunlashChecked] = useState(false);
  const [selectedEhtiyot, setSelectedEhtiyot] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [currentSelecting, setCurrentSelecting] = useState(null);
  const [amountModalOpen, setAmountModalOpen] = useState(false);
  const [isAddModal, SetIsAddModal] = useState(false);
  const { Option } = Select;
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const { data, isLoading, isError, error } = useGetTexnikAddQuery(search);
  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data.count }));
    }
  }, [data]);
  const { data: dataEhtiyot, isLoading: isLoadingEhtiyot } =
    useGetehtiyotQuery();
  const { data: dataTexnikStatistik, isLoading: isLoadingTexnikStatistik } =
    useTexnikHOlatStatistikQuery();
  const { data: dataTamir, isLoading: isLoadingTamir } = useGettamirQuery();
  const { data: dataHarakat, isLoading: isLoadingHarakat } =
    useGetharakatQuery();
  const [addTexnik, { isLoading: load, error: errr }] = useAddTexnikMutation();
  const [triggerExport, { isFetching }] = useLazyExportExcelTexnikQuery();
  const [exportPDF, { isFetching: ehtihoyFetching }] =
    useLazyExportPdftTexnikQuery();
  const handleExport = async () => {
    const blob = await triggerExport().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "texnik-korik.xlsx"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handlepdf = async () => {
    const blob = await exportPDF().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "texnik-korik.pdf"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleEnd = async (values) => {
    try {
      const formData = new FormData();
      if (values.tarkib) {
        if (Array.isArray(values.tarkib)) {
          values.tarkib.forEach((val) => {
            formData.append("tarkib", Number(val));
          });
        } else {
          formData.append("tarkib", Number(values.tarkib));
        }
      } else {
        formData.append("tarkib", 0);
      }

      // tamir_turi
      formData.append(
        "tamir_turi",
        values.tamir_turi ? Number(values.tamir_turi) : 0
      );

      // oddiy text maydonlar
      formData.append("kamchiliklar_haqida", values.kamchiliklar_haqida || "");
      formData.append(
        "bartaraf_etilgan_kamchiliklar",
        values.bartaraf_etilgan_kamchiliklar || ""
      );
      formData.append("yakunlash", yakunlashChecked);
      formData.append("password", values.password || "");

      // ehtiyot qismlar JSON qilib yuboramiz
      const ehtiyotQismlar = (values.ehtiyot_qismlar || []).map((id) => ({
        ehtiyot_qism: id,
        miqdor: amounts[id],
      }));
      formData.append("ehtiyot_qismlar", JSON.stringify(ehtiyotQismlar));

      // Faylni qo‘shish (haqiqiy fayl sifatida)
      if (yakunlashChecked && values.akt_file && values.akt_file.length > 0) {
        const file = values.akt_file[0].originFileObj;
        formData.append("akt_file", file, file.name);
      }

      // // Debug uchun
      // for (let pair of formData.entries()) {
      //   console.log(pair[0], pair[1]);
      // }

      await addTexnik(formData).unwrap();

      toast.success(t("korikJournal.texnik.toasts.successAdded"));
      SetIsAddModal(false);
      formAdd.resetFields();
      setYakunlashChecked(false);
    } catch (err) {
      console.error("Xato:", err);
      if (err.data.password) {
        toast.error(err.data.password[0]);
      }
      if (err.data.ehtiyot_qismlar) {
        toast.error(err.data.ehtiyot_qismlar);
      }
    }
  };
  const handleSubmit = async (values) => {
    try {
      const ehtiyotQismlar = (values.ehtiyot_qismlar || []).map((id) => ({
        ehtiyot_qism: id,
        miqdor: amounts[id] || 1, // miqdorni state’dan olayapmiz
      }));

      const payload = {
        tarkib: values.tarkib,
        tamir_turi: values.tamir_turi,
        kamchiliklar_haqida: values.kamchiliklar_haqida,
        ehtiyot_qismlar: ehtiyotQismlar,
        bartaraf_etilgan_kamchiliklar: values.bartaraf_etilgan_kamchiliklar,
        password: values.password,
        yakunlash: !!yakunlashChecked,
      };

      await addTexnik(payload).unwrap();
      toast.success(t("korikJournal.texnik.toasts.successAdded"));
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      console.error("Mutation error:", err);
      if (err.data.password) {
        toast.error(err.data.password[0]);
      }
      if (err.data.ehtiyot_qismlar) {
        err?.data?.ehtiyot_qismlar?.map((item) => {
          toast.error(item.non_field_errors);
        });
      }
    }
  };
  const paginatedDatas = useMemo(() => {
    const safeData = data?.results ?? []; // agar data yo‘q bo‘lsa bo‘sh array
    const start = (pagination.current - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return safeData.slice(start, end);
  }, [data, pagination]);
  useMemo(() => {
    const safeData = dataTexnikStatistik?.texnik_korikda_tarkiblar ?? []; // agar data yo‘q bo‘lsa bo‘sh array
    const start = (pagination.current - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return safeData.slice(start, end);
  }, [dataTexnikStatistik, pagination]);
  if (
    isLoading ||
    load ||
    isLoadingHarakat ||
    isLoadingTamir ||
    isLoadingEhtiyot ||
    isLoadingTexnikStatistik
  ) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }
  if (errr) {
    console.log(errr);
  }
  if (isError) {
    console.log("Xato obyekt:", error);
  }
  const handleAdd = () => {
    SetIsAddModal(true);
  };
  const handleDetails = (ide) => {
    navigate(`texnik-korik-details/${ide}/`);
  };
  const handleYakunlashChange = (checked) => {
    setYakunlashChecked(checked);
  };
  const filteredData = dataHarakat?.results?.filter(
    (item) => item.holati == "Soz_holatda" && item.is_active == true
  );
  const columns = [
    {
      title: t("korikJournal.columns.number"),
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => <strong>{index + 1}</strong>,
    },
    {
      title: t("korikJournal.columns.tarkibName"),
      key: "depo",
      width: 150,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <div>
            <div className="font-medium">{record.tarkib_nomi}</div>
          </div>
        </div>
      ),
      sorter: (a, b) =>
        `${a.depo} ${a.depo}`.localeCompare(`${b.depo} ${b.depo}`),
    },
    {
      title: t("korikJournal.columns.tamirType"),
      dataIndex: "tamir_turi_nomi",
      key: "tamir_turi_nomi",
      width: 100,
      filters: [
        ...new Set(data?.results?.map((item) => item.tamir_turi_nomi)),
      ].map((g) => ({
        text: g,
        value: g,
      })),
      onFilter: (value, record) => record.tamir_turi_nomi === value,
    },
    {
      title: t("korikJournal.columns.tarkibStatus"),
      dataIndex: "status",
      key: "status",
      width: 100,
      filters: [...new Set(data?.results?.map((item) => item.status))].map(
        (g) => ({
          text: g,
          value: g,
        })
      ),
      onFilter: (value, record) => record.status === value,
      render: (_, record) => (
        <span
          style={{
            backgroundColor:
              record.status === "Soz_holatda"
                ? "#D1FAE5"
                : record.status === "Texnik_korikda"
                ? "#FEF3C7"
                : "#E5E7EB", // default
            color:
              record.status === "Soz_holatda"
                ? "#065F46"
                : record.status === "Texnik_korikda"
                ? "#78350F"
                : "#374151", // default
            padding: "2px 6px",
            borderRadius: "4px",
          }}
        >
          {record.status === "Nosozlikda"
            ? t("harakatTarkibiHaqida.status.defective")
            : record.status === "Soz_holatda"
            ? t("harakatTarkibiHaqida.status.operational")
            : record.status === "Texnik_korikda"
            ? t("korikJournal.status.inspection")
            : "-"}
        </span>
      ),
    },

    {
      title: t("korikJournal.columns.enteredAt"),
      key: "created_at",
      width: 100,
      render: (_, record) => (
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <span>{dayjs(record.created_at).format("DD.MM.YYYY HH:mm")}</span>
          </div>
        </div>
      ),
    },

    {
      title: t("korikJournal.columns.creator"),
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
      title: t("korikJournal.columns.createdAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 100,
      render: (date) => (
        <div className="flex items-center gap-2">
          <CalendarOutlined />
          <span>{dayjs(date).format("DD.MM.YYYY")}</span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("korikJournal.columns.view"),
      key: "actions",
      width: 50,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t("korikJournal.tooltips.viewDetails")}>
            <Button
              type="text"
              icon={<EyeFilled />}
              onClick={() => handleDetails(record.id)}
              color="blue"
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
              {t("korikJournal.pageTitles.texnikList")}
            </h1>
          </div>
          <Input.Search
            placeholder={t("korikJournal.texnik.searchPlaceholder")}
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
              {t("korikJournal.buttons.exportPdf")}
            </Button>
            <Button
              variant="solid"
              color="green"
              icon={<DownloadOutlined />}
              loading={isFetching}
              onClick={handleExport}
            >
              {t("korikJournal.buttons.exportExcel")}
            </Button>
            <Button
              variant="solid"
              color="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
            >
              {t("korikJournal.buttons.add")}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <Table
            columns={columns}
            dataSource={paginatedDatas.map((item, index) => ({
              ...item,
              key: item.id || index,
            }))}
            loading={isLoading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: data?.results?.length,
              pageSizeOptions: ["5", "10", "20", "50"],
              showTotal: (total, range) =>
                t("common.pagination.showTotal", {
                  from: range[0],
                  to: range[1],
                  total,
                }),
              onChange: (page, pageSize) => {
                setPagination({ current: page, pageSize });
              },
            }}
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
            className="border border-gray-200 rounded-lg shadow-sm"
          />
        </div>
      </div>

      {/* add Modal */}
      <Modal
        title={t("korikJournal.modals.texnikAdd")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
          setYakunlashChecked(false);
        }}
        width={700}
        footer={[
          !yakunlashChecked ? (
            <Button key="save" type="primary" onClick={() => formAdd.submit()}>
              {t("korikJournal.buttons.save")}
            </Button>
          ) : (
            <Button
              key="finish"
              type="primary"
              danger
              onClick={() => formAdd.submit()}
            >
              {t("korikJournal.buttons.finish")}
            </Button>
          ),
          <Button key="cancel" onClick={() => SetIsAddModal(false)}>
            {t("korikJournal.buttons.cancel")}
          </Button>,
        ]}
      >
        <Form
          form={formAdd}
          layout="vertical"
          onFinish={yakunlashChecked ? handleEnd : handleSubmit}
        >
          {/* Tarkib */}
          <Form.Item
            name="tarkib"
            label={t("korikJournal.texnik.form.stockNumberLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.texnik.form.stockNumberRequired"),
              },
            ]}
          >
            <Select
              placeholder={t("korikJournal.texnik.form.stockNumberPlaceholder")}
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={filteredData?.map((item) => ({
                value: item?.id,
                label: `${item?.tarkib_raqami} ${item?.turi} ${item?.holati}`,
              }))}
            />
          </Form.Item>

          {/* Ta'mir turi */}
          <Form.Item
            name="tamir_turi"
            label={t("korikJournal.texnik.form.tamirTypeLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.texnik.form.tamirTypeRequired"),
              },
            ]}
          >
            <Select
              placeholder={t("korikJournal.texnik.form.tamirTypePlaceholder")}
              showSearch
              onChange={(value, option) => {
                const tamirData = option.item;
                setTamirDatas(tamirData);
              }}
              rules={[
                {
                  required: true,
                  message: t("korikJournal.texnik.form.tamirTypeRequired"),
                },
              ]}
            >
              {dataTamir?.results?.map((item) => (
                <Option key={item.id} value={item.id} item={item}>
                  {item.tamir_nomi} {item.tarkib_turi ? item.tarkib_turi : "-"}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Kamchiliklar */}
          <Form.Item
            name="kamchiliklar_haqida"
            label={t("korikJournal.texnik.form.issuesAboutLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.texnik.form.issuesAboutRequired"),
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder={t("korikJournal.texnik.form.issuesAboutPlaceholder")}
            />
          </Form.Item>

          {/* Ehtiyot qismlar */}
          <Form.Item
            name="ehtiyot_qismlar"
            label={t("korikJournal.texnik.form.ehtiyotPartsLabel")}
          >
            <Select
              mode="multiple"
              placeholder={t("korikJournal.texnik.form.ehtiyotPartsPlaceholder")}
              value={selectedEhtiyot}
              onChange={(values) => {
                // yangi qo‘shilgan itemni aniqlaymiz
                const newlyAdded = values.find(
                  (v) => !selectedEhtiyot.includes(v)
                );
                setSelectedEhtiyot(values);
                if (newlyAdded) {
                  setCurrentSelecting(newlyAdded);
                  setAmountModalOpen(true);
                }
              }}
              tagRender={(props) => {
                const { label, value, onClose } = props;

                // 🔹 value orqali dataEhtiyotdan birligini topamiz:
                const birligi =
                  dataEhtiyot?.results?.find((item) => item.id === value)
                    ?.birligi || "";

                return (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      background: "#f0f0f0",
                      padding: "2px 6px",
                      borderRadius: 4,
                      marginRight: 4,
                    }}
                  >
                    <span>{label}</span>
                    {amounts[value] && (
                      <span
                        style={{
                          background: "#1890ff",
                          color: "#fff",
                          borderRadius: 8,
                          padding: "0 6px",
                          marginLeft: 4,
                        }}
                      >
                        {/* 🔹 Miqdor + birligi badge ichida */}
                        {amounts[value]} {birligi}
                      </span>
                    )}
                    <span
                      onClick={onClose}
                      style={{
                        marginLeft: 4,
                        cursor: "pointer",
                        color: "#999",
                      }}
                    >
                      ×
                    </span>
                  </div>
                );
              }}
            >
              {dataEhtiyot?.results?.map((item) => (
                <Option key={item.id} value={item.id}>
                  {item.ehtiyotqism_nomi}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Bartaraf etilgan kamchiliklar */}
          <Form.Item
            name="bartaraf_etilgan_kamchiliklar"
            label={t("korikJournal.texnik.form.inspectionResultLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.texnik.form.inspectionResultRequired"),
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder={t("korikJournal.texnik.form.inspectionResultPlaceholder")}
            />
          </Form.Item>

          {/* Yakunlash */}
          <Form.Item
            name="yakunlash"
            label={t("korikJournal.texnik.form.finishSwitchLabel")}
            valuePropName="checked"
          >
            <Switch
              checked={yakunlashChecked}
              onChange={handleYakunlashChange}
            />
          </Form.Item>

          {/* Chiqqan vaqti va Akt file */}
          {yakunlashChecked && tamirdatas?.akt_check ? (
            <Form.Item
              name="akt_file"
              label={t("korikJournal.texnik.form.aktFileLabel")}
              valuePropName="fileList"
              getValueFromEvent={(e) =>
                Array.isArray(e) ? e : e && e.fileList
              }
              rules={[
                { required: true, message: t("korikJournal.texnik.form.aktFileRequired") },
              ]}
            >
              <Upload
                name="akt_file"
                listType="picture"
                maxCount={1}
                beforeUpload={() => false}
              >
                <Button icon={<UploadOutlined />}>
                  {t("korikJournal.buttons.uploadAkt")}
                </Button>
              </Upload>
            </Form.Item>
          ) : (
            ""
          )}

          {/* Password */}
          <Form.Item
            name="password"
            label={t("korikJournal.texnik.form.passwordLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.texnik.form.passwordRequired"),
              },
            ]}
          >
            <Input.Password placeholder={t("korikJournal.texnik.form.passwordPlaceholder")} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={t("korikJournal.modals.amount")}
        open={amountModalOpen}
        onCancel={() => setAmountModalOpen(false)}
        footer={null}
        closable={false} // 🔹 X ni o‘chiradi
        maskClosable={false} // 🔹 fonni bosib yopishni bloklaydi
      >
        {currentSelecting && (
          <div style={{ display: "flex", gap: "8px" }}>
            <InputNumber
              min={1}
              value={amounts[currentSelecting]}
              onChange={(val) =>
                setAmounts((prev) => ({ ...prev, [currentSelecting]: val }))
              }
            />
            <Button
              type="primary"
              disabled={!amounts[currentSelecting]} // input bo‘sh bo‘lsa disable
              onClick={() => setAmountModalOpen(false)}
            >
              {t("korikJournal.buttons.save")}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
