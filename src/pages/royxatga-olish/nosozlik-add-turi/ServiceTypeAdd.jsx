import Loading from '@/components/loading/loading'
import { useLanguage } from '@/context/language-context'
import {
	useNosozlikAddTypePostMutation,
	useNosozlikTypeAddQuery,
	useNosozlikTypeEditMutation,
} from '@/services/api'
import { EditOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Card, Empty, Form, Input, Modal, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import { useState } from 'react'
import { toast, Toaster } from 'sonner'

const { Title, Text } = Typography

export default function ServiceTypeAdd() {
	const { t } = useLanguage()
	const [isAddModal, SetIsAddModal] = useState(false)
	const [isEditModal, SetIsEditModal] = useState(false)
	const [valuess, SetValues] = useState(null)
	const [id, SetId] = useState(null)
	const [formAdd] = Form.useForm()
	const [formEdit] = Form.useForm()

	const { data, isLoading } = useNosozlikTypeAddQuery()

	const [addKilometr, { isLoading: load, error: errr }] =
		useNosozlikAddTypePostMutation()
	const [NosozlikTypeEdit, { isLoading: loads, error: errrs }] =
		useNosozlikTypeEditMutation()

	const handleSubmit = async values => {
		try {
			const payload = {
				nosozlik_turi: values.nosozlik_turi,
			}

			await addKilometr(payload).unwrap()

			toast.success(t('serviceType.added'))
			SetIsAddModal(false)
			formAdd.resetFields()
		} catch (err) {
			toast.error(err?.data?.message || t('serviceType.defaultError'))
			console.log(err, 'err')
		}
	}

	const handleEdit = async values => {
		try {
			const payload = {
				id,
				nosozlik_turi: values.nosozlik_turi,
			}

			console.log(payload, 'payload')
			await NosozlikTypeEdit(payload).unwrap()
			toast.success(t('serviceType.edited'))
			SetIsEditModal(false)
			formEdit.resetFields()
			SetValues(null)
			SetId(null)
		} catch (err) {
			toast.error(err?.data?.message || t('serviceType.defaultError'))
			console.log(err, 'err')
		}
	}

	const hanEdit = item => {
		SetValues(item.nosozlik_turi)
		SetId(item.id)
		formEdit.setFieldsValue({ nosozlik_turi: item.nosozlik_turi })
		SetIsEditModal(true)
	}

	if (isLoading || load || loads) {
		return (
			<div className='w-full h-screen flex justify-center items-center'>
				<Loading />
			</div>
		)
	}

	if (errr || errrs) {
		toast.error(errr?.data?.message || errrs?.data?.message)
	}

	return (
		<div className='min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/40 to-slate-100 p-4'>
			<Toaster position='top-center' />
			<div>
				<div className='flex flex-wrap items-center justify-between gap-3 '>
					<div>
						<Title level={3} style={{ margin: 0 }}>
							{t('serviceType.title')}
						</Title>
						<Text type='secondary'>{t('serviceType.subtitle')}</Text>
					</div>

					<div className='flex items-center gap-2'>
						<Tag color='blue' className='rounded-full px-3 py-1 font-medium'>
							{t('serviceType.total')}: {data?.results?.length || 0}
						</Tag>
						<Button
							type='primary'
							icon={<PlusOutlined />}
							onClick={() => {
								SetIsAddModal(true)
							}}
						>
							{t('serviceType.add')}
						</Button>
					</div>
				</div>

				<div className='mt-6'>
					{data?.results?.length > 0 ? (
						<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
							{data?.results?.map(item => (
								<Card
									key={item.id}
									className='border-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md'
								>
									<div className='mb-4 flex justify-between items-center'>
										<Tag
											color='default'
											className='rounded-full px-2 py-0.5 font-medium'
										>
											{t('serviceType.badge')}
										</Tag>
										<Button
											type='text'
											shape='circle'
											icon={<EditOutlined />}
											onClick={() => hanEdit(item)}
										/>
									</div>

									<Text
										type='secondary'
										className='block text-xs uppercase tracking-wide'
									>
										{t('serviceType.name')}
									</Text>
									<Title level={4} style={{ margin: '4px 0 12px 0' }}>
										{item.nosozlik_turi}
									</Title>

									<div className='space-y-1 text-sm text-slate-600'>
										<p>
											<span className='font-medium text-slate-800'>
												{t('serviceType.date')}:{' '}
											</span>
											{dayjs(item.created_at).format('DD.MM.YYYY HH:mm')}
										</p>
										<p>
											<span className='font-medium text-slate-800'>
												{t('serviceType.createdBy')}:{' '}
											</span>
											{item.created_by
												? item.created_by
												: t('serviceType.unknown')}
										</p>
									</div>
								</Card>
							))}
						</div>
					) : (
						<Empty
							image={Empty.PRESENTED_IMAGE_SIMPLE}
							description={t('serviceType.empty')}
							className='my-8'
						/>
					)}
				</div>
			</div>

			{/* Modal */}
			<Modal
				centered
				title={t('serviceType.addModalTitle')}
				open={isAddModal}
				onCancel={() => {
					SetIsAddModal(false)
					formAdd.resetFields()
				}}
				okText={t('serviceType.save')}
				cancelText={t('serviceType.cancel')}
				width={600}
				onOk={() => formAdd.submit()}
			>
				<Form form={formAdd} layout='vertical' onFinish={handleSubmit}>
					<Form.Item
						name='nosozlik_turi'
						label={t('serviceType.fieldLabel')}
						rules={[
							{
								required: true,
								message: t('serviceType.required'),
							},
						]}
					>
						<Input
							className='w-full'
							placeholder={t('serviceType.placeholder')}
						/>
					</Form.Item>
				</Form>
			</Modal>

			{/* Modal edit */}
			<Modal
				centered
				title={t('serviceType.editModalTitle')}
				open={isEditModal}
				onCancel={() => {
					SetIsEditModal(false)
					formEdit.resetFields()
				}}
				okText={t('serviceType.save')}
				cancelText={t('serviceType.cancel')}
				width={600}
				onOk={() => formEdit.submit()}
			>
				<Form form={formEdit} layout='vertical' onFinish={handleEdit}>
					<Form.Item
						name='nosozlik_turi'
						label={t('serviceType.fieldLabel')}
						rules={[
							{
								required: true,
								message: t('serviceType.required'),
							},
						]}
						initialValue={valuess}
					>
						<Input
							className='w-full'
							placeholder={t('serviceType.placeholder')}
						/>
					</Form.Item>
				</Form>
			</Modal>
		</div>
	)
}
