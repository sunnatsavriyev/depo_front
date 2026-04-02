import Loading from '@/components/loading/loading'
import { useLanguage } from '@/context/language-context'
import {
	useAddMarshrutMutation,
	useEditMarshrutMutation,
	useGetMashrutQuery,
} from '@/services/api'
import { PlusOutlined } from '@ant-design/icons'
import { Button, Card, Empty, Form, Input, Modal } from 'antd'
import { Edit } from 'lucide-react'
import { useState } from 'react'
import { toast, Toaster } from 'sonner'

export default function Mashrut() {
	const { t } = useLanguage()
	const [isAddModal, SetIsAddModal] = useState(false)
	const [isEditModal, SetIsEditModal] = useState(false)
	const [valuess, SetValues] = useState(null)
	const [id, SetId] = useState(null)
	const [formAdd] = Form.useForm()
	const [formEdit] = Form.useForm()
	const { data, isLoading } = useGetMashrutQuery()
	const [addMarshrut, { isLoading: load }] = useAddMarshrutMutation()
	const [NosozlikTypeEdit, { isLoading: loads }] = useEditMarshrutMutation()
	const handleSubmit = async values => {
		try {
			const payload = {
				marshrut_raqam: values.marshrut_raqam,
			}
			await addMarshrut(payload).unwrap()
			toast.success(t('mashrut.added'))
			SetIsAddModal(false)
			formAdd.resetFields()
		} catch (err) {
			if (err.data.marshrut_raqam) {
				toast.warning(err.data.marshrut_raqam[0])
			}
			console.log(err)
		}
	}
	const handleEdit = async values => {
		try {
			const payload = {
				marshrut_raqam: values.marshrut_raqam,
			}
			await NosozlikTypeEdit({ data: payload, id }).unwrap()
			toast.success(t('mashrut.edited'))
			SetIsEditModal(false)
			formEdit.resetFields()
			SetValues(null)
			SetId(null)
		} catch (err) {
			if (err.data.marshrut_raqam) {
				toast.warning(err.data.marshrut_raqam[0])
			}
			console.log(err, 'err')
		}
	}
	const hanEdit = item => {
		SetValues(item.marshrut_raqam)
		SetId(item.id)
		formEdit.setFieldsValue({ marshrut_raqam: item.marshrut_raqam })
		SetIsEditModal(true)
	}
	if (isLoading || load || loads) {
		return (
			<div className='w-full h-screen flex justify-center items-center'>
				<Loading />
			</div>
		)
	}

	return (
		<div className=' bg-gray-50 min-h-screen '>
			<Toaster position='bottom-center' richColors />
			<div className='bg-white rounded-lg shadow-sm'>
				<div className='p-4 border-b border-gray-200 w-full flex justify-between items-center'>
					<div className='flex items-center gap-4 justify-center'>
						<h1 className='text-3xl font-bold text-gray-900'>
							{t('mashrut.title')}
						</h1>
					</div>
					<Button
						type='primary'
						icon={<PlusOutlined />}
						onClick={() => {
							SetIsAddModal(true)
						}}
					>
						{t('mashrut.add')}
					</Button>
				</div>

				<div className='p-6'>
					{data?.results?.length > 0 ? (
						<div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4'>
							{data?.results?.map(item => (
								<Card key={item.id} className='shadow-md'>
									<div className='flex justify-between items-center'>
										<h3 className='text-sm font-medium text-gray-500'>
											{t('mashrut.cardTitle')}
										</h3>
										<Button
											variant='text'
											size='icon'
											color='volcano'
											onClick={() => hanEdit(item)}
										>
											<Edit />
										</Button>
									</div>
									<p className='text-lg'>
										<span className='font-bold text-2xl tracking-wide'>
											{item.marshrut_raqam}
										</span>
									</p>
								</Card>
							))}
						</div>
					) : (
						<Empty
							image={Empty.PRESENTED_IMAGE_SIMPLE}
							description={t('mashrut.empty')}
							className='my-8'
						/>
					)}
				</div>
			</div>

			{/* Modal */}
			<Modal
				centered
				title={t('mashrut.addModalTitle')}
				open={isAddModal}
				onCancel={() => {
					SetIsAddModal(false)
					formAdd.resetFields()
				}}
				okText={t('mashrut.save')}
				cancelText={t('mashrut.cancel')}
				width={600}
				onOk={() => formAdd.submit()}
			>
				<Form form={formAdd} layout='vertical' onFinish={handleSubmit}>
					<Form.Item
						name='marshrut_raqam'
						label={t('mashrut.fieldLabel')}
						rules={[
							{
								required: true,
								message: t('mashrut.required'),
							},
						]}
					>
						<Input className='w-full' placeholder={t('mashrut.placeholder')} />
					</Form.Item>
				</Form>
			</Modal>

			{/* Modal edit */}
			<Modal
				centered
				title={t('mashrut.editModalTitle')}
				open={isEditModal}
				onCancel={() => {
					SetIsEditModal(false)
					formEdit.resetFields()
				}}
				okText={t('mashrut.save')}
				cancelText={t('mashrut.cancel')}
				width={600}
				onOk={() => formEdit.submit()}
			>
				<Form form={formEdit} layout='vertical' onFinish={handleEdit}>
					<Form.Item
						name='marshrut_raqam'
						label={t('mashrut.fieldLabel')}
						rules={[
							{
								required: true,
								message: t('mashrut.required'),
							},
						]}
						initialValue={valuess}
					>
						<Input className='w-full' placeholder={t('mashrut.placeholder')} />
					</Form.Item>
				</Form>
			</Modal>
		</div>
	)
}
