import { useNavigate } from 'react-router-dom'
import NotificationWidget from './modalNOtifications'

export default function Notiofication() {
	const navigate = useNavigate()

	return (
		<div className='w-full min-h-[200px]'>
			<NotificationWidget
				showTrigger={false}
				defaultOpen
				onOpenChange={open => {
					if (!open) {
						navigate('/')
					}
				}}
			/>
		</div>
	)
}
