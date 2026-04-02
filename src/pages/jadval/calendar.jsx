import Loading from '@/components/loading/loading'
import { useLanguage } from '@/context/language-context'
import {
	useGetharakatQuery,
	useGetJadvalQuery,
	useLazyExporPDFJadvalQuery,
} from '@/services/api'
import { ClearOutlined, CloudDownloadOutlined } from '@ant-design/icons'
import {
	Alert,
	Badge,
	Button,
	Calendar,
	Modal,
	Select,
	Space,
	Table,
	Tooltip,
} from 'antd'
import dayjs from 'dayjs'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

const Calendars = () => {
	const { t, language, translations } = useLanguage()
	const [refreshKey, setRefreshKey] = useState(0)
	const [yil, setYil] = useState(null)
	const [oy, setOy] = useState(null)
	const [tarkib_id, SetTarkib_id] = useState('')
	const [mod, setMod] = useState(false)
	const [value, setValue] = useState(() => dayjs())
	const [selectedValue, setSelectedValue] = useState(() => dayjs())
	const [isModalOpen, setIsModalOpen] = useState(false)
	const [selectedData, setSelectedData] = useState([])
	const { data: harakat, isLoading: lodasss } = useGetharakatQuery()
	const { data, isLoading, refetch } = useGetJadvalQuery({ tarkib_id })
	const [exportPDF, { isFetching: pdfLoading }] = useLazyExporPDFJadvalQuery()
	const yillar = Array.from({ length: 6 }, (_, i) => 2025 + i)
	const months =
		translations[language]?.common?.months || translations.uz.common.months
	const oylar = months.map((nom, index) => ({ nom, value: index + 1 }))
	const results = data?.results?.filter(item => item?.tamir_nomi)
	const getListData = date => {
		const formattedDate = date.format('YYYY-MM-DD')
		return results?.filter(item => item.sana === formattedDate)
	}
	const dateCellRender = value => {
		const listData = getListData(value)
		if (listData.length === 0) return null
		return (
			<div>
				<ul
					style={{
						position: 'absolute',
						bottom: '4px',
						left: '6px',
						display: 'flex',
						gap: '3px',
						margin: 0,
						padding: 0,
						listStyle: 'none',
					}}
				>
					{listData.map((_, index) => (
						<li key={index}>
							<Badge status='processing' />
						</li>
					))}
				</ul>
			</div>
		)
	}
	const onSelect = newValue => {
		setValue(newValue)
		setSelectedValue(newValue)
		const items = getListData(newValue)
		if (items.length > 0) {
			setSelectedData(items)
			setIsModalOpen(true)
		} else {
			// Show toast instead of opening modal for empty dates
			toast.info(
				`${newValue.format('YYYY-MM-DD')} ${t('calendar.noDataForDate')}`,
			)
		}
		setRefreshKey(prev => prev + 1)
	}
	useEffect(() => {
		if (selectedValue) {
			const items = getListData(selectedValue)
			setSelectedData(items)
		}
	}, [data, selectedValue])
	if (isLoading || lodasss) {
		return (
			<div className='w-full h-screen flex justify-center items-center'>
				<Loading />
			</div>
		)
	}
	const onPanelChange = newValue => {
		setValue(newValue)
	}
	const columns = [
		{
			title: t('calendar.depotName'),
			dataIndex: 'depo_nomi',
			key: 'depo_nomi',
		},
		{
			title: t('calendar.stockNumber'),
			dataIndex: 'tarkib_raqami',
			key: 'tarkib_raqami',
		},
		{
			title: t('calendar.repairType'),
			dataIndex: 'tamir_nomi',
			key: 'tamir_nomi',
		},
		{
			title: t('calendar.date'),
			dataIndex: 'sana',
			key: 'sana',
		},
	]
	const clear = () => {
		SetTarkib_id('')
	}
	const ochpdf = async () => {
		setMod(true)
	}
	const handlepdf = async () => {
		const blob = await exportPDF({ oy, yil }).unwrap()
		toast.success(t('calendar.pdfSuccess'))
		const url = window.URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = `${oy + '.' + yil}-jadvali.pdf`
		document.body.appendChild(a)
		a.click()
		a.remove()
	}
	return (
		<div className='w-full h-screen flex justify-start items-center p-5 flex-col'>
			<div className=' w-full pb-4 flex justify-between items-center'>
				<div className='flex items-center gap-3'>
					<Select
						showSearch
						type='primary'
						placeholder={t('calendar.selectRollingStock')}
						value={tarkib_id || undefined}
						optionFilterProp='children'
						filterOption={(input, option) =>
							option?.children
								?.toString()
								?.toLowerCase()
								?.includes(input.toLowerCase())
						}
						filterSort={(optionA, optionB) =>
							optionA.children
								.toString()
								.toLowerCase()
								.localeCompare(optionB.children.toString().toLowerCase())
						}
						onChange={value => {
							SetTarkib_id(value)
						}}
					>
						{harakat?.results?.map(item => (
							<Select.Option key={item?.id} value={item?.id}>
								{item?.tarkib_raqami}
							</Select.Option>
						))}
					</Select>
					<Button variant='solid' color='primary' onClick={clear}>
						{t('calendar.clear')} <ClearOutlined />
					</Button>
				</div>
				<div>
					<Space size='middle'>
						<Tooltip title={t('calendar.pdfTooltip')}>
							<Button
								variant='solid'
								color='volcano'
								size='middle'
								loading={pdfLoading}
								onClick={() => ochpdf()}
								icon={<CloudDownloadOutlined />}
							>
								{t('calendar.pdfDownload')}
							</Button>
						</Tooltip>
					</Space>
				</div>
			</div>
			<div>
				<Alert
					message={`${t('calendar.selectedDate')}: ${selectedValue?.format('YYYY-MM-DD')}`}
					className='mb-4'
				/>

				<Calendar
					value={value}
					onSelect={onSelect}
					onPanelChange={onPanelChange}
					dateCellRender={dateCellRender}
				/>

				{/* Modal - Only shows when there is data */}
				<Modal
					title={`${selectedValue.format(
						'YYYY-MM-DD',
					)} ${t('calendar.scheduleDataSuffix')}`}
					open={isModalOpen}
					onCancel={() => setIsModalOpen(false)}
					footer={null}
					width={700}
				>
					<div className='flex justify-between items-center mb-4'>
						<h3 className='text-lg font-semibold'>
							{t('calendar.scheduleList')}
						</h3>
					</div>
					<Table
						key={refreshKey}
						columns={columns}
						dataSource={
							selectedData?.map(item => ({
								...item,
								key: item.id,
							})) || []
						}
						pagination={false}
					/>
				</Modal>

				{/* PDF Export Modal */}
				<Modal
					title={t('calendar.pdfModalTitle')}
					open={mod}
					onCancel={() => setMod(false)}
					footer={null}
					width={700}
				>
					<div style={{ display: 'flex', gap: '16px' }}>
						<Select
							placeholder={t('calendar.selectYear')}
							style={{ flex: 1 }}
							value={yil}
							onChange={value => setYil(value)}
						>
							{yillar.map(y => (
								<Select.Option key={y} value={y}>
									{y}
								</Select.Option>
							))}
						</Select>

						<Select
							placeholder={t('calendar.selectMonth')}
							style={{ flex: 1 }}
							value={oy}
							onChange={value => setOy(value)}
						>
							{oylar.map(o => (
								<Select.Option key={o.value} value={o.value}>
									{o.nom}
								</Select.Option>
							))}
						</Select>
					</div>

					<div style={{ marginTop: '20px' }}>
						<Button type='primary' onClick={handlepdf} disabled={!yil || !oy}>
							{t('calendar.confirm')}
						</Button>
					</div>
				</Modal>
			</div>
		</div>
	)
}

export default Calendars
