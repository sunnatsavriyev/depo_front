"use client";

import Loading from "@/components/loading/loading";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useLazyExporExcelAllTexnikKorikQuery,
  useLazyExporPDFAllTexnikKorikQuery,
  useLazyExporPDFAllTexnikKorikTexnikQuery,
  useTexnikHOlatStatistikQuery,
} from "@/services/api";
import {
  CalendarOutlined,
  DownloadOutlined,
  EyeFilled,
  FilterOutlined,
} from "@ant-design/icons";
import { Button, Empty, Table, Tooltip } from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast, Toaster } from "sonner";
import { useLanguage } from "@/context/language-context";

export default function AllTexnikKoriklar() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const { data, isLoading } = useTexnikHOlatStatistikQuery();
  useEffect(() => {
    if (data?.count !== undefined) {
      setPagination((prev) => ({ ...prev, total: data.count }));
    }
  }, [data]);
  const [triggerExport, { isFetching }] =
    useLazyExporExcelAllTexnikKorikQuery();
  const [exportPDF2, { isFetching: ehtihoyFetching }] =
    useLazyExporPDFAllTexnikKorikQuery();
  const [exportPDF1, { isFetching: ehtihoyFetchings }] =
    useLazyExporPDFAllTexnikKorikTexnikQuery();
  const handleExport = async () => {
    try {
      const blob = await triggerExport().unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Barcha-texnik-koriklar.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t("allTexnik.excelSuccess"));
    } catch (error) {
      toast.error(t("allTexnik.excelError"));
      console.log(error);
    }
  };

  const handlePDFTexnik = async () => {
    try {
      const blob = await exportPDF1().unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Barcha-texnik-koriklar-koriklar.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t("allTexnik.pdfSuccess"));
    } catch (error) {
      toast.error(t("allTexnik.pdfError"));
      console.log(error);
    }
  };

  const handlePDFNosoz = async () => {
    try {
      const blob = await exportPDF2().unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Barcha-nosozlik-koriklar.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toast.success(t("allTexnik.pdfSuccess"));
    } catch (error) {
      toast.error(t("allTexnik.pdfError"));
      console.log(error);
    }
  };
  const paginatedDatas = useMemo(() => {
    const safeData = data?.texnik_korikda_tarkiblar ?? [];
    const start = (pagination.current - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return safeData.slice(start, end);
  }, [data, pagination]);

  const paginatedDatass = useMemo(() => {
    const safeData = data?.nosozlikda_tarkiblar ?? [];
    const start = (pagination.current - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return safeData.slice(start, end);
  }, [data, pagination]);

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
        <Loading />
      </div>
    );
  }
  const handleDetails = (nosozlik_id) => {
    navigate(`texnik-ko'rik-qoshish/texnik-korik-details/${nosozlik_id}`);
  };
  const NosozhandleDetails = (korik_id) => {
    navigate(`defective-details/${korik_id}`);
  };
  const columns = [
    {
      title: t("allTexnik.columns.index"),
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => <strong>{index + 1}</strong>,
    },
    {
      title: t("allTexnik.columns.stockName"),
      key: "tarkib_raqami",
      width: 150,
      render: (_, record) => (
        <div className="font-medium text-gray-900 truncate flex items-center gap-2">
          {record?.tarkib_raqami}
        </div>
      ),
    },

    {
      title: t("allTexnik.columns.enteredAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 140,
      render: (date) => (
        <div className="text-sm text-gray-600">
          {dayjs(date).format("DD.MM.YYYY HH:mm")}
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("allTexnik.columns.creator"),
      dataIndex: "created_by",
      key: "created_by",
      width: 120,
      render: (text) => <div className="text-sm text-gray-700">{text}</div>,
    },
    {
      title: t("allTexnik.columns.actions"),
      key: "actions",
      width: 80,
      fixed: "right",
      align: "center",
      render: (_, record) => (
        <Tooltip title={t("allTexnik.tooltips.view")}>
          <Button
            type="text"
            icon={<EyeFilled />}
            onClick={() => NosozhandleDetails(record.nosozlik_id)}
            className="text-blue-600 hover:text-blue-800"
          />
        </Tooltip>
      ),
    },
  ];
  const columnsTwo = [
    {
      title: t("allTexnik.columns.index"),
      dataIndex: "index",
      key: "index",
      align: "center",
      width: 70,
      render: (_, __, index) => <strong>{index + 1}</strong>,
    },
    {
      title: t("allTexnik.columns.stockName"),
      dataIndex: "tarkib_raqami",
      key: "tarkib_raqami",
      width: 180,
      render: (_, record) => (
        <div className="font-medium text-gray-900 truncate flex items-center gap-2">
          {record?.tarkib_raqami}
        </div>
      ),
    },
    {
      title: t("allTexnik.columns.repairType"),
      dataIndex: "tamir_turi",
      key: "tamir_turi",
      width: 120,
      filters: [...new Set(data?.results?.map((item) => item.tamir_turi))].map(
        (g) => ({
          text: g,
          value: g,
        })
      ),
      onFilter: (value, record) => record.tamir_turi === value,
    },

    {
      title: t("allTexnik.columns.enteredAt"),
      dataIndex: "created_at",
      key: "created_at",
      width: 140,
      render: (date) => (
        <div className="text-sm text-gray-600">
          {dayjs(date).format("DD.MM.YYYY HH:mm")}
        </div>
      ),
      sorter: (a, b) => dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
    },
    {
      title: t("allTexnik.columns.creator"),
      dataIndex: "created_by",
      key: "created_by",
      width: 120,
      render: (text) => <div className="text-sm text-gray-700">{text}</div>,
    },
    {
      title: t("allTexnik.columns.actions"),
      key: "actions",
      width: 80,
      fixed: "right",
      align: "center",
      render: (_, record) => (
        <Tooltip title={t("allTexnik.tooltips.view")}>
          <Button
            type="text"
            icon={<EyeFilled />}
            onClick={() => handleDetails(record.korik_id)}
            className="text-blue-600 hover:text-blue-800"
          />
        </Tooltip>
      ),
    },
  ];

  // URLga qarab aktiv tabni aniqlaymiz
  let activeTab = "birinchi"; // default
  if (location.pathname.includes("texnik")) activeTab = "ikkinchi";
  if (location.pathname.includes("nosozlik")) activeTab = "birinchi";
  return (
    <div className="min-h-screen  p-6">
      <Toaster position="bottom-center" richColors />
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {t("allTexnik.pageTitle")}
        </h1>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
        <div className="p-6">
          <Tabs defaultValue={activeTab} className="w-full">
            <div className="mb-6 border-b border-gray-200">
              <TabsList className="grid grid-cols-2 w-full max-w-md bg-gray-100 p-1 rounded-lg">
                <TabsTrigger
                  value="birinchi"
                  className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm rounded-md transition-all"
                >
                  <span className="flex items-center gap-2">
                    <FilterOutlined className="text-lg" />
                    {t("allTexnik.tabs.nosozliklar")}
                  </span>
                </TabsTrigger>
                <TabsTrigger
                  value="ikkinchi"
                  className="data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm rounded-md transition-all"
                >
                  <span className="flex items-center gap-2">
                    <CalendarOutlined className="text-lg" />
                    {t("allTexnik.tabs.texnikKoriklar")}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* === Nosozliklar Tab === */}
            <TabsContent value="birinchi" className="mt-0">
              <div className="space-y-4">
                <Table
                  columns={columns}
                  dataSource={paginatedDatass.map((item, index) => ({
                    ...item,
                    key: item.id || index,
                  }))}
                  loading={isLoading}
                  pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: data?.nosozlikda_tarkiblar?.length || 0,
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
                    className: "mt-4",
                  }}
                  scroll={{ x: 1000 }}
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                          <div className="text-center py-12">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {t("common.emptyTitle")}
                            </h3>
                            <p className="text-gray-500">
                              {t("allTexnik.empty.nosozliklar")}
                            </p>
                          </div>
                        }
                      />
                    ),
                  }}
                  className="border-0 shadow-sm rounded-lg overflow-hidden"
                  rowClassName="hover:bg-blue-50 transition-colors"
                />

                <div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-200">
                  <Button
                    type="primary"
                    danger
                    size="large"
                    icon={<DownloadOutlined />}
                    loading={ehtihoyFetching}
                    onClick={handlePDFNosoz}
                    className="rounded-lg"
                  >
                    {t("allTexnik.pdfNosozDownload")}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* === Texnik Ko'riklar Tab === */}
            <TabsContent value="ikkinchi" className="mt-0">
              <div className="space-y-4">
                <Table
                  columns={columnsTwo}
                  dataSource={paginatedDatas.map((item, index) => ({
                    ...item,
                    key: item.id || index,
                  }))}
                  loading={isLoading}
                  pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: data?.texnik_korikda_tarkiblar?.length || 0,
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
                    className: "mt-4",
                  }}
                  scroll={{ x: 1000 }}
                  locale={{
                    emptyText: (
                      <Empty
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                        description={
                          <div className="text-center py-12">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {t("common.emptyTitle")}
                            </h3>
                            <p className="text-gray-500">
                              {t("allTexnik.empty.texnikKoriklar")}
                            </p>
                          </div>
                        }
                      />
                    ),
                  }}
                  className="border-0 shadow-sm rounded-lg overflow-hidden"
                  rowClassName="hover:bg-blue-50 transition-colors"
                />

                <div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-200">
                  <Button
                    type="primary"
                    danger
                    size="large"
                    icon={<DownloadOutlined />}
                    loading={ehtihoyFetchings}
                    onClick={handlePDFTexnik}
                    className="rounded-lg"
                  >
                    {t("allTexnik.pdfTexnikDownload")}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
