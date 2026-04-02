'use client'

import { LANGUAGE_STORAGE_KEY, useLanguage } from '@/context/language-context'
import { cn } from '@/lib/utils'
import NotificationWidget from '@/pages/notiofications/modalNOtifications'
import { useGetDepQuery, useGetProfileMeQuery } from '@/services/api'
import { DashboardFilled, GlobalOutlined } from '@ant-design/icons'
import { Select } from 'antd'
import {
	BadgePlus,
	BetweenHorizontalStart,
	CalendarX as Calendar1,
	CarTaxiFront as ChartNoAxesGantt,
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	FileText,
	LocateIcon,
	LogOut,
	NotebookTabs,
	Table,
	TrainFront,
	Waypoints,
	Wrench,
	X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export function AppleSidebar() {
	const [isCollapsed, setIsCollapsed] = useState(false)
	const [activeItem, setActiveItem] = useState('home')
	const [expandedItems, setExpandedItems] = useState(new Set())
	const [showExitConfirm, setShowExitConfirm] = useState(false)
	const { language, setLanguage, languageOptions, t } = useLanguage()
	const navigate = useNavigate()
	const { data: profileData, isLoading, refetch } = useGetProfileMeQuery()
	const { data: dataDepo, isLoading: depoLoading } = useGetDepQuery()

	const isLoggedIn = !!localStorage.getItem('token')

	useEffect(() => {
		// login tugagandan keyin chaqiring
		refetch()
	}, [isLoggedIn])

	const toggleExpanded = itemId => {
		const newExpanded = new Set()
		if (!expandedItems.has(itemId)) {
			newExpanded.add(itemId)
		}
		setExpandedItems(newExpanded)
	}

	const handleNavigation = item => {
		setActiveItem(item.id)

		if (item.subItems && item.subItems.length > 0) {
			// agar bolalari bo'lsa faqat expand qilish
			toggleExpanded(item.id)
		} else {
			// bolalari bo'lmasa navigatsiya qilish
			navigate(item.path)
		}
	}

	const handleExitClick = () => {
		setShowExitConfirm(true)
	}

	const handleConfirmExit = () => {
		const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY)
		localStorage.removeItem('tokens')
		localStorage.clear()
		if (savedLanguage) {
			localStorage.setItem(LANGUAGE_STORAGE_KEY, savedLanguage)
		}
		setShowExitConfirm(false)
		navigate('/login')
		window.location.reload()
	}

	const handleCancelExit = () => {
		setShowExitConfirm(false)
	}

	const sidebarItems = [
		{
			id: 'dashboard',
			label: t('sidebar.dashboard'),
			icon: DashboardFilled,
			path: '/',
			// badge: 1202,
		},
		{
			id: 'Jadval',
			label: t('sidebar.schedule'),
			icon: Table,
			path: '/Texnik-Jadval',
			// badge: 1202,
		},
		{
			id: 'Kalendar',
			label: t('sidebar.calendar'),
			icon: Calendar1,
			path: '/Kalendar',
			// badge: 1202,
		},
		{
			id: 'texnikkoriklaris ',
			label: t('sidebar.technicalInspections'),
			icon: NotebookTabs,
			// badge: 8556,
			path: "/hozirgi-texnik-ko'riklar",
		},
		{
			id: 'Royxatga olish',
			label: t('sidebar.registration'),
			icon: TrainFront,
			// badge: 1896,
			subItems: [
				{
					id: 'depo',
					label: t('sidebar.depot'),
					icon: ChartNoAxesGantt,
					// badge: 3,
					path: '/deponi-royxatga-olish',
				},
				{
					id: 'Ehtiyotqismlari',
					label: t('sidebar.spareParts'),
					icon: NotebookTabs,
					// badge: 8556,
					path: '/ehtiyot-qismlarini-royxatga-olish',
				},

				{
					id: 'Harakattarkibi',
					label: t('sidebar.rollingStock'),
					icon: BetweenHorizontalStart,
					// badge: 400,
					path: '/harakat-tarkibini-royxatga-olish',
				},
				{
					id: 'tamirlash',
					label: t('sidebar.repair'),
					icon: Wrench,
					// badge: 15,
					path: '/tamirlash-turi-royxatga-olish',
				},
				{
					id: 'trash',
					label: t('sidebar.defectType'),
					icon: BadgePlus,
					path: '/service-type-add',
				},
				{
					id: 'mashmash',
					label: t('sidebar.routes'),
					icon: ChartNoAxesGantt,
					// badge: 3,
					path: "/mashrutlarni-ro'yxatga-olish",
				},
			],
		},
		{
			id: 'harakatTarkibi',
			label: t('sidebar.rollingStock'),
			icon: Waypoints,
			subItems: depoLoading
				? []
				: dataDepo?.results?.map(item => ({
						id: `depo-${item.id}`, // ✅ noyob id
						label: `${item?.depo_nomi} (${item?.qisqacha_nomi})`,
						icon: LocateIcon,
						path:
							'/depo-' +
							item.depo_nomi
								?.toLowerCase()
								?.replace(/\s+/g, '-')
								?.replace(/[^\w-]/g, '') +
							`/${item.id}`,
					})) || [],
		},
		{
			id: 'texnikkorikjurnali',
			label: t('sidebar.inspectionJournal'),
			icon: Wrench,
			subItems: [
				{
					id: "Texnik ko'rik qo'shish",
					label: t('sidebar.addInspection'),
					icon: Wrench,
					path: "/texnik-ko'rik-qoshish",
				},
				{
					id: "Nosozlik qo'shish",
					label: t('sidebar.addDefect'),
					icon: Wrench,
					path: '/nosozliklar-qoshish',
				},
			],
		},
		{
			id: 'dastur',
			label: t('sidebar.programInfo'),
			icon: FileText,
			path: '/dastur-haqida',
		},
	]

	return (
		<>
			<div
				className={cn(
					'flex flex-col bg-gradient-to-b from-blue-600 via-blue-500 to-blue-700 border-r border-blue-800/30 transition-all duration-300 ease-in-out ',
					isCollapsed ? 'w-16' : 'w-64',
				)}
			>
				{/* Header */}
				<div className='flex items-center justify-between p-4 border-b border-blue-500/30'>
					{!isCollapsed && (
						<div className='flex items-center gap-2'>
							<div className='w-8 h-8 flex items-center justify-center'>
								<img src='/logos.png' alt='Logo' />
							</div>
							<span className='font-semibold text-white'>
								{t('sidebar.title')}
							</span>
						</div>
					)}
					<button
						onClick={() => setIsCollapsed(!isCollapsed)}
						className='p-1.5 rounded-md hover:bg-blue-500/40 transition-all duration-200 active:scale-95'
					>
						{isCollapsed ? (
							<ChevronRight className='w-4 h-4 text-white' />
						) : (
							<ChevronLeft className='w-4 h-4 text-white' />
						)}
					</button>
				</div>

				{/* Navigation Items */}
				<nav className='flex-1 p-2 space-y-1 overflow-y-auto overflow-x-hidden'>
					{sidebarItems.map(item => {
						const Icon = item.icon
						const isActive = activeItem === item.id
						const hasSubItems = item.subItems && item.subItems.length > 0
						const isExpanded = expandedItems.has(item.id)

						return (
							<div key={item.id} className='space-y-1'>
								{/* Main Item */}
								<button
									onClick={() => handleNavigation(item, hasSubItems)}
									className={cn(
										'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative',
										isActive
											? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
											: 'text-white/90 hover:bg-white/15 hover:text-white',
										isCollapsed && 'justify-center px-2',
									)}
								>
									<Icon
										className={cn(
											'flex-shrink-0 transition-all duration-200',
											isActive
												? 'w-5 h-5 drop-shadow-md'
												: 'w-5 h-5 group-hover:scale-110 drop-shadow-sm',
											isCollapsed && 'w-6 h-6',
										)}
									/>

									{!isCollapsed && (
										<>
											<span className='font-medium text-sm truncate flex-1 text-left'>
												{item.label}
											</span>
											<div className='flex items-center gap-2'>
												{item.badge && (
													<span
														className={cn(
															'px-2 py-0.5 text-xs rounded-full font-medium',
															isActive
																? 'bg-white/30 text-white'
																: 'bg-white/20 text-white',
														)}
													>
														{item.badge}
													</span>
												)}
												{hasSubItems && (
													<div className='transition-transform duration-300'>
														{isExpanded ? (
															<ChevronUp className='w-4 h-4' />
														) : (
															<ChevronDown className='w-4 h-4' />
														)}
													</div>
												)}
											</div>
										</>
									)}

									{/* Tooltip for collapsed state */}
									{isCollapsed && (
										<div className='absolute left-full ml-2 px-2 py-1 bg-white text-blue-700 text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 font-medium shadow-lg'>
											{item.label}
											{item.badge && (
												<span className='ml-1 px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-xs'>
													{item.badge}
												</span>
											)}
										</div>
									)}
								</button>

								{hasSubItems && !isCollapsed && (
									<div
										className={cn(
											'overflow-hidden transition-all duration-300 ease-in-out',
											isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0',
										)}
									>
										<div className='ml-6 space-y-1 pt-1'>
											{item.subItems?.map(subItem => {
												const SubIcon = subItem.icon
												const isSubActive = activeItem === subItem.id

												return (
													<button
														key={subItem.id}
														onClick={() => handleNavigation(subItem)}
														className={cn(
															'w-full flex items-center gap-3 px-3 py-2 rounded-md transition-all duration-200 group text-sm',
															isSubActive
																? 'bg-white/25 text-white shadow-md'
																: 'text-white/80 hover:bg-white/15 hover:text-white',
														)}
													>
														<SubIcon className='w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 drop-shadow-sm' />
														<span className='font-medium truncate flex-1 text-left'>
															{subItem.label}
														</span>
														{subItem.badge && (
															<span
																className={cn(
																	'px-1.5 py-0.5 text-xs rounded-full font-medium',
																	isSubActive
																		? 'bg-white/30 text-white'
																		: 'bg-white/20 text-white',
																)}
															>
																{subItem.badge}
															</span>
														)}
													</button>
												)
											})}
										</div>
									</div>
								)}
							</div>
						)
					})}
				</nav>

				{/* Footer */}
				<div className='p-4 border-t border-blue-500/30 space-y-3'>
					{!isCollapsed ? (
						<div className='rounded-xl border border-white/15 bg-white/10 p-2 backdrop-blur-sm'>
							<div className='mb-2 flex items-center gap-2 text-xs font-medium text-white/80'>
								<GlobalOutlined />
								<span>{t('sidebar.languageLabel')}</span>
							</div>
							<Select
								value={language}
								onChange={setLanguage}
								style={{ width: '100%' }}
								options={languageOptions}
								size='middle'
							/>
						</div>
					) : (
						<div className='relative group'>
							<button
								type='button'
								className='w-full flex items-center justify-center rounded-lg bg-white/10 py-2 text-white transition-all duration-200 hover:bg-white/15'
							>
								<GlobalOutlined />
							</button>
							<div className='absolute left-full top-1/2 ml-2 -translate-y-1/2 rounded-md bg-white px-2 py-1 text-xs font-medium text-blue-700 opacity-0 shadow-lg transition-opacity duration-200 pointer-events-none whitespace-nowrap group-hover:opacity-100'>
								{t('sidebar.languageLabel')}:{' '}
								{languageOptions.find(item => item.value === language)?.label}
							</div>
						</div>
					)}

					{/* Exit Button */}
					<button
						onClick={handleExitClick}
						className={cn(
							'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-300 group',
							'text-white bg-red-600 hover:bg-red-500 active:scale-95',
							isCollapsed && 'justify-center px-2',
						)}
					>
						<LogOut
							className={cn(
								'flex-shrink-0 transition-transform duration-200 group-hover:scale-110 drop-shadow-sm',
								isCollapsed ? 'w-6 h-6' : 'w-5 h-5',
							)}
						/>
						{!isCollapsed && (
							<span className='font-medium text-sm'>{t('sidebar.logout')}</span>
						)}

						{/* Tooltip for collapsed state */}
						{isCollapsed && (
							<div className='absolute left-full ml-2 px-2 py-1 bg-white text-blue-700 text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 font-medium shadow-lg'>
								{t('sidebar.exitApp')}
							</div>
						)}
					</button>

					{/* User Profile */}
					<div
						className={cn(
							'flex items-center gap-3',
							isCollapsed && 'justify-center',
						)}
					>
						<div className='w-8 h-8 bg-white/20 rounded-full flex items-center justify-center border border-white/30'>
							<span className='text-sm font-medium text-white'>
								{isLoading
									? '...'
									: profileData?.username
										? profileData.username.charAt(0).toUpperCase() +
											profileData.username
												.charAt(profileData.username.length - 1)
												.toUpperCase()
										: ''}
							</span>
						</div>
						{!isCollapsed && (
							<div className='flex-1 min-w-0'>
								<p className='text-sm font-medium text-white truncate'>
									{isLoading ? t('sidebar.loading') : profileData?.username}
								</p>
								<p className='text-xs text-white/70 truncate'>
									{isLoading ? t('sidebar.loading') : profileData?.role}
								</p>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Exit Confirmation Modal with Animation */}
			{showExitConfirm && (
				<div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200'>
					<div className='bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-sm mx-4 shadow-2xl animate-in zoom-in-95 duration-200'>
						<div className='flex items-center justify-between mb-4'>
							<h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
								{t('sidebar.exitConfirmTitle')}
							</h3>
							<button
								onClick={handleCancelExit}
								className='p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors'
							>
								<X className='w-5 h-5 text-gray-500' />
							</button>
						</div>

						<p className='text-gray-600 dark:text-gray-300 mb-6 text-sm leading-relaxed'>
							{t('sidebar.exitConfirmText')}
						</p>

						<div className='flex gap-3'>
							<button
								onClick={handleCancelExit}
								className='flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200'
							>
								{t('sidebar.cancel')}
							</button>
							<button
								onClick={handleConfirmExit}
								className='flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all duration-200 transform hover:scale-105 active:scale-95'
							>
								{t('sidebar.confirmExit')}
							</button>
						</div>
					</div>
				</div>
			)}
			<NotificationWidget />
		</>
	)
}
