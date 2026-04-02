import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Button,
  Modal,
  Form,
  Empty,
  Pagination,
  Card,
  DatePicker,
  InputNumber,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import {
  useAddKunlikYurishMutation,
  useKunlikYurishDetailQuery,
} from "@/services/api";
import Loading from "@/components/loading/loading";
import { toast, Toaster } from "sonner";
import GoBack from "@/components/GoBack";
import { useLanguage } from "@/context/language-context";

export default function KunlikYurish() {
  const { t } = useLanguage();
  const [isAddModal, SetIsAddModal] = useState(false);
  const [formAdd] = Form.useForm();
  const { id } = useParams();

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 40,
    total: 0,
  });

  const { data, isLoading } = useKunlikYurishDetailQuery({ id });

  const [addKilometr, { isLoading: load, error: errr }] =
    useAddKunlikYurishMutation();

  useEffect(() => {
    if (data?.length) {
      setPagination((prev) => ({ ...prev, total: data.length }));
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

  const handleSubmit = async (values) => {
    try {
      const payload = {
        tarkib: id, // paramsdan olgan id
        kilometr: values.kilometr,
        sana: values.sana.format("YYYY-MM-DD"), // date string format
      };

      await addKilometr(payload).unwrap();

      toast.success(t("kunlikYurish.toasts.addSuccess"));
      SetIsAddModal(false);
      formAdd.resetFields();
    } catch (err) {
      toast.error(err?.data?.message || t("kunlikYurish.toasts.error"));
      console.log(err, "err");
    }
  };

  // 🔹 Frontend pagination uchun data-ni bo‘lish
  const startIndex = (pagination.current - 1) * pagination.pageSize;
  const endIndex = startIndex + pagination.pageSize;
  const paginatedData = data?.slice(startIndex, endIndex);

  return (
    <div className=" bg-gray-50 min-h-screen">
      <Toaster position="bottom-center" richColors />
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200 w-full flex justify-between items-center">
          <div className="flex items-center gap-4">
            <GoBack />
            <h1 className="text-3xl font-bold text-gray-900">
              {t("kunlikYurish.pageTitle", {
                name: data?.[0]?.tarkib_nomi || "",
              })}
            </h1>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => SetIsAddModal(true)}
          >
            {t("kunlikYurish.addButton")}
          </Button>
        </div>

        <div className="p-6">
          {paginatedData?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {paginatedData.map((item, index) => (
                <Card key={item.id} className="shadow-md">
                  <h3 className="text-lg font-bold">ID: {index + 1}</h3>
                  <p>
                    <span className="font-medium">
                      {t("kunlikYurish.card.kilometerLabel")}
                    </span>
                    {item.kilometr} {t("kunlikYurish.card.km")}
                  </p>
                  <p>
                    <span className="font-medium">
                      {t("kunlikYurish.card.creatorLabel")}
                    </span>
                    {item.created_by}
                  </p>
                  <p>
                    <span className="font-medium">
                      {t("kunlikYurish.card.dateLabel")}
                    </span>
                    {item.sana}
                  </p>
                </Card>
              ))}
            </div>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={t("common.emptyDescription")}
              className="my-8"
            />
          )}

          {/* Pagination */}
          {pagination.total > 0 && (
            <div className="flex justify-end mt-6">
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={(page, pageSize) =>
                  setPagination((prev) => ({
                    ...prev,
                    current: page,
                    pageSize,
                  }))
                }
                pageSizeOptions={["6", "12", "20", "50"]}
                showTotal={(total, range) =>
                  t("common.pagination.showTotal", {
                    from: range[0],
                    to: range[1],
                    total,
                  })
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal
        title={t("kunlikYurish.modal.title")}
        open={isAddModal}
        onCancel={() => {
          SetIsAddModal(false);
          formAdd.resetFields();
        }}
        okText={t("kunlikYurish.modal.save")}
        cancelText={t("kunlikYurish.modal.cancel")}
        width={600}
        onOk={() => formAdd.submit()}
      >
        <Form form={formAdd} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="kilometr"
            label={t("kunlikYurish.modal.kilometerLabel")}
            rules={[
              { required: true, message: t("kunlikYurish.modal.kilometerRequired") },
            ]}
          >
            <InputNumber
              min={1}
              className="w-full"
              placeholder={t("kunlikYurish.modal.kilometerPlaceholder")}
            />
          </Form.Item>

          <Form.Item
            name="sana"
            label={t("kunlikYurish.modal.dateLabel")}
            rules={[
              { required: true, message: t("kunlikYurish.modal.dateRequired") },
            ]}
          >
            <DatePicker className="w-full" format="DD.MM.YYYY" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
