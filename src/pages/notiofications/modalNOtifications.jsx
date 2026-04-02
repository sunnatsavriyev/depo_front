import { useLanguage } from '@/context/language-context'
import {
	useEditNotificationsMutation,
	useGetNotificationNosozlikQuery,
} from '@/services/api'
import {
	AppstoreOutlined,
	BellOutlined,
	CheckCircleFilled,
	ClockCircleOutlined,
	ToolOutlined,
	WarningOutlined,
} from '@ant-design/icons'
import {
	Avatar,
	Badge,
	Button,
	Card,
	Empty,
	List,
	Modal,
	Space,
	Spin,
	Tabs,
	Tag,
	Tooltip,
	Typography,
} from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

const { Text, Title } = Typography

const normalizeNotifications = data => {
	const all = [
		...(data?.texnik_korik || []).map(item => ({
			...item,
			type: 'texnik_korik',
		})),
		...(data?.ehtiyot_qism || []).map(item => ({
			...item,
			type: 'ehtiyot_qism',
		})),
		...(data?.nosozlik || []).map(item => ({ ...item, type: 'nosozlik' })),
	]

	return all.sort((a, b) => {
		if (a.is_read !== b.is_read) {
			return Number(a.is_read) - Number(b.is_read)
		}
		const aDate = new Date(a.created_at || a.createdAt || 0).getTime()
		const bDate = new Date(b.created_at || b.createdAt || 0).getTime()
		return bDate - aDate
	})
}

const formatDate = value => {
	if (!value) return ''
	const date = new Date(value)
	if (Number.isNaN(date.getTime())) return ''
	return date.toLocaleString('uz-UZ', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	})
}

export default function NotificationWidget({
	showTrigger = true,
	defaultOpen = false,
	forceOpen = false,
	onOpenChange,
}) {
	const { t } = useLanguage()
	const { data, isLoading } = useGetNotificationNosozlikQuery()
	const [notifications, setNotifications] = useState([])
	const [activeTab, setActiveTab] = useState('all')
	const [isOpen, setIsOpen] = useState(defaultOpen || forceOpen)
	const [readingId, setReadingId] = useState(null)
	const [isReadingAll, setIsReadingAll] = useState(false)
	const [editnotif, { isLoading: isMutating }] = useEditNotificationsMutation()

	const TYPE_META = {
		texnik_korik: {
			label: t('notifications.technicalInspection'),
			color: '#2563eb',
			bg: '#eff6ff',
			border: '#bfdbfe',
			tag: 'blue',
			icon: <ToolOutlined />,
		},
		ehtiyot_qism: {
			label: t('notifications.sparePart'),
			color: '#4338ca',
			bg: '#eef2ff',
			border: '#c7d2fe',
			tag: 'geekblue',
			icon: <AppstoreOutlined />,
		},
		nosozlik: {
			label: t('notifications.defect'),
			color: '#0891b2',
			bg: '#ecfeff',
			border: '#a5f3fc',
			tag: 'cyan',
			icon: <WarningOutlined />,
		},
		default: {
			label: t('notifications.defaultType'),
			color: '#64748b',
			bg: '#f8fafc',
			border: '#e2e8f0',
			tag: 'default',
			icon: <WarningOutlined />,
		},
	}

	useEffect(() => {
		if (data) {
			setNotifications(normalizeNotifications(data))
		}
	}, [data])

	useEffect(() => {
		if (forceOpen) {
			setIsOpen(true)
		}
	}, [forceOpen])

	const unreadNotifications = useMemo(
		() => notifications.filter(item => !item.is_read),
		[notifications],
	)

	const handleModalOpenChange = open => {
		if (!forceOpen) {
			setIsOpen(open)
		}
		onOpenChange?.(open)
	}

	const handleRead = async item => {
		if (!item || item.is_read || isMutating) return

		try {
			setReadingId(item.id)
			const { type, ...rest } = item
			const payloads = {
				...rest,
				is_read: true,
			}
			await editnotif({ id: item.id, payloads }).unwrap()

			setNotifications(prev =>
				prev.map(notification =>
					notification.id === item.id
						? { ...notification, is_read: true }
						: notification,
				),
			)
			toast.success(t('notifications.readSuccess'))
		} catch (err) {
			console.log(err, 'err')
			toast.error(t('notifications.readError'))
		} finally {
			setReadingId(null)
		}
	}

	const handleReadAll = async () => {
		if (!unreadNotifications.length || isReadingAll) return

		try {
			setIsReadingAll(true)
			await Promise.all(
				unreadNotifications.map(item => {
					const { type, ...rest } = item
					const payloads = {
						...rest,
						is_read: true,
					}
					return editnotif({ id: item.id, payloads }).unwrap()
				}),
			)

			setNotifications(prev => prev.map(item => ({ ...item, is_read: true })))
			toast.success(t('notifications.readAllSuccess'))
		} catch (err) {
			console.log(err, 'err')
			toast.error(t('notifications.readAllError'))
		} finally {
			setIsReadingAll(false)
			setReadingId(null)
		}
	}

	const renderNotificationList = list => {
		if (isLoading) {
			return (
				<div className='h-72 flex items-center justify-center'>
					<Spin size='large' />
				</div>
			)
		}

		if (!list.length) {
			return <Empty description={t('notifications.notFound')} />
		}

		return (
			<List
				dataSource={list}
				split={false}
				renderItem={item => {
					const meta = TYPE_META[item.type] || TYPE_META.default
					const createdText = formatDate(item.created_at || item.createdAt)

					return (
						<List.Item key={item.id} style={{ padding: 0, marginBottom: 12 }}>
							<Card
								size='small'
								style={{
									width: '100%',
									background: meta.bg,
									borderColor: meta.border,
									opacity: item.is_read ? 0.75 : 1,
									borderRadius: 14,
								}}
							>
								<Space
									align='start'
									size={12}
									style={{ width: '100%', justifyContent: 'space-between' }}
								>
									<Space align='start' size={12}>
										<Avatar
											icon={meta.icon}
											style={{ backgroundColor: 'white', color: meta.color }}
										/>

										<div>
											<Text strong>{item.title}</Text>
											<div>
												<Text type='secondary'>{item.message}</Text>
											</div>
											<Space
												size={6}
												style={{ marginTop: 8, flexWrap: 'wrap' }}
											>
												<Tag color={meta.tag}>{meta.label}</Tag>
												{item.is_read ? (
													<Tag icon={<CheckCircleFilled />} color='default'>
														{t('notifications.read')}
													</Tag>
												) : (
													<Tag color='processing'>{t('notifications.new')}</Tag>
												)}
												{createdText && (
													<Tag icon={<ClockCircleOutlined />} color='default'>
														{createdText}
													</Tag>
												)}
											</Space>
										</div>
									</Space>

									{!item.is_read && (
										<Button
											type='primary'
											size='small'
											loading={isMutating && readingId === item.id}
											onClick={() => handleRead(item)}
										>
											{t('notifications.readAction')}
										</Button>
									)}
								</Space>
							</Card>
						</List.Item>
					)
				}}
			/>
		)
	}

	const tabItems = [
		{
			key: 'all',
			label: `${t('notifications.allTab')} (${notifications.length})`,
			children: renderNotificationList(notifications),
		},
		{
			key: 'unread',
			label: `${t('notifications.newTab')} (${unreadNotifications.length})`,
			children: renderNotificationList(unreadNotifications),
		},
	]

	return (
		<>
			{showTrigger && (
				<div className='fixed bottom-6 right-6 z-40'>
					<Tooltip title={t('notifications.tooltip')}>
						<Badge count={unreadNotifications.length} size='small'>
							<Button
								type='primary'
								shape='circle'
								size='large'
								onClick={() => handleModalOpenChange(true)}
								icon={<BellOutlined />}
								style={{
									width: 56,
									height: 56,
									boxShadow: '0 14px 30px rgba(37, 99, 235, 0.35)',
								}}
							/>
						</Badge>
					</Tooltip>
				</div>
			)}

			<Modal
				title={
					<Space>
						<BellOutlined style={{ color: '#2563eb' }} />
						<Title level={5} style={{ margin: 0 }}>
							{t('notifications.title')}
						</Title>
						<Tag color='blue'>
							{notifications.length} {t('notifications.total')}
						</Tag>
						<Tag color='cyan'>
							{unreadNotifications.length} {t('notifications.new')}
						</Tag>
					</Space>
				}
				open={isOpen}
				onCancel={() => handleModalOpenChange(false)}
				width={920}
				centered
				style={{ top: 20 }}
				footer={[
					<Button key='close' onClick={() => handleModalOpenChange(false)}>
						{t('notifications.close')}
					</Button>,
					<Button
						key='read-all'
						type='primary'
						onClick={handleReadAll}
						disabled={!unreadNotifications.length}
						loading={isReadingAll}
					>
						{t('notifications.readAll')}
					</Button>,
				]}
			>
				<Tabs
					activeKey={activeTab}
					onChange={setActiveTab}
					items={tabItems}
					style={{ marginTop: 8 }}
				/>
			</Modal>
		</>
	)
}
