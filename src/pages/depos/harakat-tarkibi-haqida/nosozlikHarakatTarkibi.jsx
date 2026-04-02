import { useNavigate, useParams } from "react-router-dom";
import { Table, Skeleton, Empty, Button, Space, Tooltip } from "antd";
import { Wrench, Calendar } from "lucide-react";
import dayjs from "dayjs";
import {
  ArrowRightOutlined,
  CloudDownloadOutlined,
  EyeFilled,
} from "@ant-design/icons";
import { toast } from "sonner";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  useGetTamirForTexnikKorikQuery,
  useLazyExportPDFnosozQuery,
} from "@/services/api";
import { useLanguage } from "@/context/language-context";

export default function NosozlikHarakatTarkibi() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useGetTamirForTexnikKorikQuery(id);
  const [exportPDF, { isFetching: pdfLoading }] = useLazyExportPDFnosozQuery();

  // 🔹 Bitta funksiya — tafsilotlar sahifasiga o'tish uchun
  const handleWindows = (recordId) => {
    navigate(`/defective-details/${recordId}`);
  };

  // 🔹 PDF faylni yuklab olish
  const handlepdf = async (recordId) => {
    try {
      const blob = await exportPDF(recordId).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nosozlik-${recordId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success(t("harakatTarkibiHaqida.pdfSuccess"));
    } catch (error) {
      toast.error(t("harakatTarkibiHaqida.pdfError"));
    }
  };

  // 🔹 Jadval ustunlari
  const columns = [
    {
      title: t("harakatTarkibiHaqida.columns.index"),
      dataIndex: "index",
      key: "index",
      width: 80,
      render: (_, __, index) => index + 1,
    },
    {
      title: t("harakatTarkibiHaqida.columns.cause"),
      dataIndex: "nosozlik_turi",
      key: "nosozlik_turi",
      width: 250,
    },
    {
      title: t("harakatTarkibiHaqida.columns.enteredAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 180,
      render: (date) => (
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span>{dayjs(date).format("DD.MM.YYYY HH:mm")}</span>
        </div>
      ),
    },
    {
      title: t("harakatTarkibiHaqida.columns.exitedAt"),
      dataIndex: "chiqqan_vaqti",
      key: "chiqqan_vaqti",
      width: 180,
      render: (date) => (
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-500" />
          <span>{dayjs(date).format("DD.MM.YYYY HH:mm")}</span>
        </div>
      ),
    },
    {
      title: t("harakatTarkibiHaqida.columns.download"),
      key: "download",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          {/* Akt fayl yuklash */}
          <Tooltip title={t("harakatTarkibiHaqida.tooltips.aktDownload")}>
            <Button
              type="default"
              icon={<CloudDownloadOutlined />}
              onClick={() => {
                const link = document.createElement("a");
                link.href = record.akt_file;
                link.download = "";
                document.body.appendChild(link);
                link.click();
                link.remove();
                toast.success(t("harakatTarkibiHaqida.aktSuccess"));
              }}
            >
              {t("harakatTarkibiHaqida.aktFile")}
            </Button>
          </Tooltip>

          {/* PDF fayl yuklash */}
          <Tooltip title={t("harakatTarkibiHaqida.tooltips.pdfDownload")}>
            <Button
              type="primary"
              icon={<CloudDownloadOutlined />}
              loading={pdfLoading}
              disabled={record?.steps?.results?.length === 1}
              onClick={() => handlepdf(record.id)}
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
      width: 150,
      fixed: "right",
      render: (_, record) => (
        <Tooltip title={t("harakatTarkibiHaqida.tooltips.viewDetails")}>
          <Button
            type="dashed"
            icon={<EyeFilled />}
            onClick={() => handleWindows(record.id)}
          >
            {t("harakatTarkibiHaqida.viewButton")}
          </Button>
        </Tooltip>
      ),
    },
  ];

  // 🔹 Yuklanayotgan holat
  if (isLoading) {
    return (
      <div className="w-full mt-10">
        <Skeleton active paragraph={{ rows: 10 }} />
      </div>
    );
  }

  // 🔹 Jadvalni render qilish
  return (
    <div className="mt-10 bg-gradient-to-br from-background to-background">
      <Card className="border-border/50 shadow-lg w-full">
        <CardHeader className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2">
            <div className="rounded-lg bg-red-500/10 p-2">
              <Wrench className="h-5 w-5 text-red-500" />
            </div>
            <CardTitle className="text-2xl font-bold">
              {t("harakatTarkibiHaqida.nosozlikTitle")}
            </CardTitle>
          </div>
          <CardDescription className="text-base">
            {t("harakatTarkibiHaqida.nosozlikSubtitle")}
          </CardDescription>
        </CardHeader>

        <div className="p-4">
          {data?.nosozliklar?.length ? (
            <Table
              columns={columns}
              dataSource={data.nosozliklar.slice(0, 5)}
              rowKey={(record) => record.id}
              pagination={false}
              className="cursor-pointer hover:shadow-md"
            />
          ) : (
            <Empty
              description={
                <span className="text-gray-500">
                  {t("harakatTarkibiHaqida.noData")}
                </span>
              }
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          )}
        </div>

        <div className="w-full text-end px-5 pb-4">
          <Button
            type="primary"
            onClick={() => navigate(`/nosozliklar-data/${id}`)}
          >
            {t("harakatTarkibiHaqida.viewAll")} <ArrowRightOutlined />
          </Button>
        </div>
      </Card>
    </div>
  );
}
