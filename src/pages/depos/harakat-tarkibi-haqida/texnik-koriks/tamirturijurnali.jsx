import { useState } from "react";
import {
  Table,
  Button,
  Space,
  Tooltip,
  Empty,
  Pagination,
  Skeleton,
} from "antd";
import {
  CalendarOutlined,
  CloudDownloadOutlined,
  EyeFilled,
} from "@ant-design/icons";
import dayjs from "dayjs";
import {
  useGetTexnikKorikForTablesQuery,
  useLazyExportPDFtexnikQuery,
} from "@/services/api";
import { toast, Toaster } from "sonner";
import { Eye } from "lucide-react";
import GoBack from "@/components/GoBack";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/context/language-context";
export default function TamirturiJurnali({ datas, tarkib }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;
  const { data, isLoading } = useGetTexnikKorikForTablesQuery();
  const [exportPDF, { isFetching: pdfLoading }] = useLazyExportPDFtexnikQuery();
  const filteredData = data?.results?.filter(
    (item) => item?.tamir_turi_nomi === datas && item?.tarkib_nomi == tarkib
  );
  const paginatedData = filteredData?.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const handlepdf = async (id) => {
    const blob = await exportPDF(id).unwrap();
    toast.success(t("harakatTarkibiHaqida.pdfSuccessMsg"));
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tarkib}-harakat-tarkibi-bo'yicha.pdf`; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleWindows = (ud) => {
    navigate(`/texnik-ko'rik-qoshish/texnik-korik-details/${ud}/`);
  };

  const columns = [
    {
      title: t("harakatTarkibiHaqida.columns.id"),
      dataIndex: "id",
      key: "id",
      width: 80,
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: t("harakatTarkibiHaqida.columns.enteredAtTexnik"),
      dataIndex: "created_at",
      key: "created_at",
      width: 150,
      render: (date) => (
        <div className="flex items-center gap-2">
          <CalendarOutlined />
          <span>{dayjs(date).format("DD.MM.YYYY HH:mm")}</span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("harakatTarkibiHaqida.columns.exitedAtTexnik"),
      dataIndex: "chiqqan_vaqti",
      key: "chiqqan_vaqti",
      width: 150,
      render: (date) => (
        <div className="flex items-center gap-2">
          <CalendarOutlined />
          <span>{dayjs(date).format("DD.MM.YYYY HH:mm")}</span>
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("harakatTarkibiHaqida.columns.inspector"),
      dataIndex: "created_by",
      key: "created_by",
      width: 250,
      render: (_, record) => {
        const users = record?.steps?.results;
        if (!users || users.length === 0) {
          return (
            <span className="text-gray-400">
              {t("harakatTarkibiHaqida.noUserInfo")}
            </span>
          );
        }

        // Takrorlanmas foydalanuvchilar ro'yxati
        const uniqueUsers = [
          ...new Set(users.map((u) => u.created_by || "Noma’lum")),
        ];

        return (
          <div className="flex flex-wrap gap-2">
            {uniqueUsers.map((name, i) => (
              <span
                key={i}
                className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-medium"
              >
                {name}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      title: t("harakatTarkibiHaqida.columns.download"),
      key: "actions",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t("harakatTarkibiHaqida.tooltips.aktDownload")}>
            <Button
              variant="solid"
              color="geekblue"
              icon={<CloudDownloadOutlined />}
              disabled={record.akt_file == null ? true : false}
              onClick={() => {
                const link = document.createElement("a");
                link.href = record.akt_file;
                link.download = "";
                toast.success(t("harakatTarkibiHaqida.aktSuccess"));
                document.body.appendChild(link);
                link.click();
                link.remove();
              }}
            >
              {t("harakatTarkibiHaqida.aktFile")}
            </Button>
          </Tooltip>
          <Tooltip title={t("harakatTarkibiHaqida.tooltips.pdfFormat")}>
            <Button
              variant="solid"
              color="volcano"
              loading={pdfLoading}
              disabled={record?.steps?.results?.length == 1 ? true : false}
              onClick={() => handlepdf(record.id)}
              icon={<CloudDownloadOutlined />}
            >
              {t("harakatTarkibiHaqida.pdf")}
            </Button>
          </Tooltip>
        </Space>
      ),
    },
    {
      title: t("harakatTarkibiHaqida.columns.view"),
      key: "actions",
      width: 100,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t("harakatTarkibiHaqida.tooltips.viewDetails")}>
            <Button
              variant="solid"
              color="primary"
              onClick={() => handleWindows(record.id)}
              icon={<EyeFilled />}
            >
              {t("harakatTarkibiHaqida.anotherView")}
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ];
  if (isLoading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-sm mt-10">
        <Skeleton active paragraph={{ rows: 6 }} />
        <Skeleton active paragraph={{ rows: 6 }} />
        <Skeleton active paragraph={{ rows: 6 }} />
      </div>
    );
  }
  return (
    <div className="bg-gray-50 mb-5 mt-10">
      <Toaster position="bottom-center" richColors />
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 w-full flex justify-between items-center">
          <div className="flex items-center gap-4 justify-center">
            <h1 className="text-3xl font-bold text-gray-900">
              {datas} {t("harakatTarkibiHaqida.texnikJurnalTitleSuffix")}
            </h1>
          </div>
        </div>

        <div className="p-6">
          <Table
            columns={columns}
            dataSource={paginatedData?.map((item, index) => ({
              ...item,
              key: item.id || index,
            }))}
            pagination={false}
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
          <div className="flex w-full justify-start mt-10">
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={filteredData?.length}
              onChange={(page) => setCurrentPage(page)}
              showSizeChanger={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
