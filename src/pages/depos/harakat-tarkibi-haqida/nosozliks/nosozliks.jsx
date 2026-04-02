import Loading from "@/components/loading/loading";
import {
  useGetOneDepoQuery,
  useGetTamirForDataQuery,
  useLazyExportExcelNosozQuery,
  useLazyExportPDFNosozQuery,
} from "@/services/api";
import { Button, Card, Descriptions, Empty, Image, Space, Tooltip } from "antd";
import { motion } from "framer-motion";
import { Info, TrainFront } from "lucide-react";
import { useParams } from "react-router-dom";
import { CloudDownloadOutlined } from "@ant-design/icons";
import { toast, Toaster } from "sonner";
import NosozlikJurnali from "./nosozlikJurnali";
import GoBack from "@/components/GoBack";
import { useLanguage } from "@/context/language-context";

const Nosozliks = () => {
  const { t } = useLanguage();
  const { id, sub_id } = useParams();
  const { data, isLoading, isError, error } = useGetOneDepoQuery(id);
  const { data: tamir, isLoading: loadss } = useGetTamirForDataQuery();
  const tamirFiltered = tamir?.results?.find(
    (item) => item.tamir_nomi == sub_id
  );
  const [exportPDF, { isFetching: pdfLoading }] = useLazyExportPDFNosozQuery();
  const [triggerExport, { isFetching: excelLoad }] =
    useLazyExportExcelNosozQuery();
  const handlepdf = async (ide) => {
    const blob = await exportPDF(ide).unwrap();
    toast.success(t("harakatTarkibiHaqida.pdfSuccessMsg"));
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nosozliklar.pdf`; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const handleExport = async (ide) => {
    const blob = await triggerExport(ide).unwrap();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nosozliklar.xlsx`; // fayl nomi
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  if (isLoading || loadss) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }
  if (isError) {
    console.error("Depo ma'lumotini olishda xatolik:", error);
    return (
      <div className="w-full h-screen flex flex-col justify-center items-center text-center">
        <Empty description={t("harakatTarkibiHaqida.notFound")} />
        <p className="text-gray-500 mt-2">
          {t("korikJournal.texnik.toasts.statusPrefix")}
          {error?.status || "no-status"}
        </p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Empty description={t("harakatTarkibiHaqida.noDataMsg")} />
      </div>
    );
  }
  return (
    <div className="w-full h-screen overflow-y-auto p-2 bg-gray-50">
      <Toaster position="bottom-center" richColors />
      <Card
        className="shadow-lg rounded-2xl"
        title={
          <motion.div
            className="bg-gradient-to-r my-2 from-blue-700 via-blue-500 to-blue-500 rounded-2xl text-white p-4 shadow-lg flex items-center justify-between"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Metro icon (chap tomonda) */}

            <div className="flex space-x-3">
              <GoBack />
              <motion.div
                className="bg-white/20 p-3 rounded-full"
                whileHover={{ scale: 1.1, rotate: 10 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <TrainFront className="w-8 h-8 text-white" />
              </motion.div>

              {/* Ma’lumotlar (o‘ng tomonda) */}
              <div>
                <motion.h2
                  className="text-3xl font-bold tracking-wide"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  {data?.tarkib_raqami || "Noma’lum"}
                </motion.h2>
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <Info className="w-4 h-4" />
                  <p>
                    {t("harakatTarkibiHaqida.nosozInfoText", { subId: sub_id })}
                  </p>
                </div>
              </div>
            </div>
            <div>
              <Space size="middle">
                <Tooltip title={t("harakatTarkibiHaqida.nosozExcelTooltip")}>
                  <Button
                    variant="solid"
                    color="green"
                    icon={<CloudDownloadOutlined />}
                    size="large"
                    loading={excelLoad}
                    onClick={() => handleExport(id)}
                  >
                    {t("harakatTarkibiHaqida.excelDownload")}
                  </Button>
                </Tooltip>

                <Tooltip title={t("harakatTarkibiHaqida.nosozPdfTooltip")}>
                  <Button
                    variant="solid"
                    color="volcano"
                    size="large"
                    loading={pdfLoading}
                    onClick={() => handlepdf(id)} // ✅ shu yerda ham id yuboriladi
                    icon={<CloudDownloadOutlined />}
                  >
                    {t("harakatTarkibiHaqida.pdfDownload")}
                  </Button>
                </Tooltip>
              </Space>
            </div>
          </motion.div>
        }
      >
        <div className="flex flex-col md:flex-row gap-8">
          {/* Depo rasmi */}
          <div className="flex justify-center">
            <Image
              src={
                data?.image ||
                "https://via.placeholder.com/600x400?text=Rasm yo‘q"
              }
              alt="tarkib rasmi"
              height={465}
              width={600}
              className="rounded-lg shadow-md object-cover"
            />
          </div>

          {/* Ma'lumotlar */}
          <div className="flex-1">
            <Descriptions
              title={t("harakatTarkibiHaqida.descriptions.title")}
              bordered
              column={1}
              size="middle"
            >
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.stockNumber")}>
                {data?.tarkib_raqami || "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.type")}>
                {data?.turi || "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.status")}>
                {(() => {
                  let colorClass = "";
                  let text = "";

                  switch (data?.holati) {
                    case "Soz_holatda":
                      colorClass = "text-green-600 p-2 bg-green-200";
                      text = t("harakatTarkibiHaqida.status.operational");
                      break;
                    case "Nosozlikda":
                      colorClass = "text-red-600 p-2 bg-red-200";
                      text = t("harakatTarkibiHaqida.status.defective");
                      break;
                    case "Texnik_korikda":
                      colorClass = "text-yellow-700 p-2 bg-yellow-200";
                      text = t("harakatTarkibiHaqida.status.inspection");
                      break;
                    default:
                      colorClass = "text-gray-600 p-2 bg-gray-300";
                      text = t("harakatTarkibiHaqida.status.unknown");
                  }
                  return (
                    <span className={`${colorClass} rounded-2xl`}>{text}</span>
                  );
                })()}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.startYear")}>
                {data.ishga_tushgan_vaqti
                  ? new Date(data.ishga_tushgan_vaqti).getFullYear()
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.operationalYear")}>
                {data.eksplutatsiya_vaqti
                  ? new Date(data.eksplutatsiya_vaqti).getFullYear()
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.depotName")}>
                {data?.depo || "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.createdAt")}>
                {data?.created_at
                  ? (() => {
                      const date = new Date(data.created_at);
                      const day = String(date.getDate()).padStart(2, "0");
                      const month = String(date.getMonth() + 1).padStart(
                        2,
                        "0"
                      );
                      const year = date.getFullYear();
                      return `${day}-${month}-${year}`;
                    })()
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label={t("harakatTarkibiHaqida.descriptions.createdBy")}>
                {data?.created_by || "-"}
              </Descriptions.Item>
            </Descriptions>
          </div>
        </div>
      </Card>
      <NosozlikJurnali datas={sub_id} tarkib={data?.tarkib_raqami} id={id} />
    </div>
  );
};
export default Nosozliks;
