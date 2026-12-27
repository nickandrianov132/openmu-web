import { useFetchOnlineQuery } from '../../services/onlineApi';
import OnlineCountStatus from './online/OnlineCountStatus';
import OnlineIndicator from './online/OnlineIndicator';

const Online = () => {
    const { data, isSuccess, isError } = useFetchOnlineQuery(undefined, {
        pollingInterval: 15000, // автообновление каждые 15 сек без перезагрузки страницы
    });

    const isOnline = isSuccess && !isError && Boolean(data?.isServerOnline);
    const onlineCount = isOnline ? (data?.online ?? 0) : 0;

    return (
        <div className='online_container'>
            <OnlineIndicator online={onlineCount} />
            <OnlineCountStatus online={onlineCount} isServerOnline={isOnline} />
        </div>
    );
}

export default Online;
