import GoBack from "@/components/GoBack";
import Loading from "@/components/loading/loading";
import {
  useAddNosozlikMutation,
  useGetehtiyotQuery,
  useGetharakatQuery,
  useGetNosozlikQuery,
  useLazyDefectiveExcelQuery,
  useLazyDefectivePdfQuery,
  useNosozlikTypeAddQuery,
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
export default function NosozAdd() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [formAdd] = Form.useForm();
  const [yakunlashChecked, setYakunlashChecked] = useState(false);
  const [selectedEhtiyot, setSelectedEhtiyot] = useState([]);
  const [amounts, setAmounts] = useState({}); // { id: miqdor }
  const [currentSelecting, setCurrentSelecting] = useState(null); // hozir modalda qaysi id tanlanmoqda
  const [amountModalOpen, setAmountModalOpen] = useState(false);
  const [isAddModal, SetIsAddModal] = useState(false);
  const { Option } = Select;
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const { data, isLoading, isError, error } = useGetNosozlikQuery(search);
  const { data: nosozType, isLoading: nosozTypeLoading } =
    useNosozlikTypeAddQuery();
  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data.count }));
    }
  }, [data]);
  const { data: dataEhtiyot, isLoading: isLoadingEhtiyot } =
    useGetehtiyotQuery();
  const { data: dataHarakat, isLoading: isLoadingHarakat } =
    useGetharakatQuery();
  const [addNosozlik, { isLoading: load, error: errr }] =
    useAddNosozlikMutation();
  const [triggerExport, { isFetching }] = useLazyDefectiveExcelQuery();
  const [exportPDF, { isFetching: ehtihoyFetching }] =
    useLazyDefectivePdfQuery();
  const handleExport = async () => {
    const blob = await triggerExport().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nosozlik.xlsx"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handlepdf = async () => {
    const blob = await exportPDF().unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nosozlik.pdf"; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleEnd = async (values) => {
    console.log(values);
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
      }
      formData.append("nosozliklar_haqida", values.nosozliklar_haqida);
      const ehtiyotQismlar = (values.ehtiyot_qismlar || []).map((id) => ({
        ehtiyot_qism: id,
        miqdor: amounts[id],
      }));
      formData.append("ehtiyot_qismlar", JSON.stringify(ehtiyotQismlar));
      formData.append(
        "bartaraf_etilgan_nosozliklar",
        values.bartaraf_etilgan_nosozliklar
      );
      formData.append("yakunlash", yakunlashChecked);
      if (yakunlashChecked) {
        if (values.akt_file && values.akt_file.length > 0) {
          const file = values.akt_file[0].originFileObj;
          formData.append("akt_file", file, file.name);
        }
      }
      formData.append("password", values.password);
      await addNosozlik(formData).unwrap();
      toast.success(t("korikJournal.nosoz.toasts.successFinished"));
      SetIsAddModal(false);
      formAdd.resetFields();
      setYakunlashChecked(false);
    } catch (err) {
      console.error("Xato:", err);
      if (err.data.password) {
        toast.error(err.data.password[0]);
      }
    }
  };
  const handleSubmit = async (values) => {
    try {
      const ehtiyotQismlar = (values.ehtiyot_qismlar || []).map((id) => ({
        ehtiyot_qism: id,
        miqdor: amounts[id] || 1,
      }));
      const payload = {
        tarkib: values.tarkib,
        nosozliklar_haqida: values.nosozliklar_haqida,
        ehtiyot_qismlar: ehtiyotQismlar,
        bartaraf_etilgan_nosozliklar: values.bartaraf_etilgan_nosozliklar,
        password: values.password,
        yakunlash: !!yakunlashChecked,
      };

      await addNosozlik(payload).unwrap();
      toast.success(t("korikJournal.nosoz.toasts.successAdded"));
      SetIsAddModal(false);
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
  if (
    isLoading ||
    load ||
    isLoadingHarakat ||
    isLoadingEhtiyot ||
    nosozTypeLoading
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
  const handleDetails = (defective_id) => {
    navigate(`defective-details/${defective_id}`);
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
                ? "#D1FAE5" // yashil fon – soz
                : record.status === "Nosozlikda"
                ? "#FEE2E2" // qizil fon – nosozlik
                : "#E5E7EB", // default fon
            color:
              record.status === "Soz_holatda"
                ? "#065F46" // yashil text
                : record.status === "Nosozlikda"
                ? "#991B1B" // qizil text
                : "#374151", // default text
            padding: "2px 6px",
            borderRadius: "4px",
            fontWeight: 500,
          }}
        >
          {record.status === "Soz_holatda"
            ? t("harakatTarkibiHaqida.status.operational")
            : record.status === "Nosozlikda"
            ? t("harakatTarkibiHaqida.status.defective")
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
            <h1 className="text-3xl font-bold text-red-400 py-1 px-2 bg-red-100 rounded-lg">
              {t("korikJournal.pageTitles.nosozList")}
            </h1>
          </div>
          <Input.Search
            placeholder={t("korikJournal.nosoz.searchPlaceholder")}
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
              total: data?.results?.length, // backend emas, frontend bo‘yicha umumiy
              showSizeChanger: true,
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
            className="border border-gray-200 rounded-lg"
          />
        </div>
      </div>

      {/* add Modal */}
      <Modal
        title={t("korikJournal.modals.nosozAdd")}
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
            label={t("korikJournal.nosoz.form.stockNumberLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.nosoz.form.stockNumberRequired"),
              },
            ]}
          >
            <Select
              placeholder={t("korikJournal.nosoz.form.stockNumberPlaceholder")}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                option?.children?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {filteredData?.map((item) => (
                <Option key={item.id} value={item.id}>
                  {item.tarkib_raqami} {item.guruhi} {item.holati}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Kamchiliklar */}
          <Form.Item
            name="nosozliklar_haqida"
            label={t("korikJournal.nosoz.form.nosozTypeLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.nosoz.form.nosozTypeRequired"),
              },
            ]}
          >
            <Select
              placeholder={t("korikJournal.nosoz.form.nosozTypePlaceholder")}
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                option?.children?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {nosozType?.results?.map((item) => (
                <Option key={item.id} value={item.nosozlik_turi}>
                  {item.nosozlik_turi}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Ehtiyot qismlar */}
          <Form.Item
            name="ehtiyot_qismlar"
            label={t("korikJournal.nosoz.form.ehtiyotPartsLabel")}
          >
            <Select
              mode="multiple"
              placeholder={t("korikJournal.nosoz.form.ehtiyotPartsPlaceholder")}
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
            name="bartaraf_etilgan_nosozliklar"
            label={t("korikJournal.nosoz.form.bartarafResultLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.nosoz.form.bartarafResultRequired"),
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder={t("korikJournal.nosoz.form.bartarafResultPlaceholder")}
            />
          </Form.Item>

          {/* Yakunlash */}
          <Form.Item
            name="yakunlash"
            label={t("korikJournal.nosoz.form.finishSwitchLabel")}
            valuePropName="checked"
          >
            <Switch
              checked={yakunlashChecked}
              onChange={handleYakunlashChange}
            />
          </Form.Item>

          {/* Chiqqan vaqti va Akt file */}
          {yakunlashChecked && (
            <Form.Item
              name="akt_file"
              label={t("korikJournal.nosoz.form.aktFileLabel")}
              valuePropName="fileList"
              getValueFromEvent={(e) =>
                Array.isArray(e) ? e : e && e.fileList
              }
              rules={[
                {
                  required: true,
                  message: t("korikJournal.nosoz.form.aktFileRequired"),
                },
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
          )}

          {/* Password */}
          <Form.Item
            name="password"
            label={t("korikJournal.nosoz.form.passwordLabel")}
            rules={[
              {
                required: true,
                message: t("korikJournal.nosoz.form.passwordRequired"),
              },
            ]}
          >
            <Input.Password placeholder={t("korikJournal.nosoz.form.passwordPlaceholder")} />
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
