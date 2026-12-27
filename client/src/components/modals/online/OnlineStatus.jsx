
const OnlineStatus = ({isServerOnline }) => {

    return (
        // to make offline status uncomment this:
        // <div className="offline_status_div"></div>
          <div className={isServerOnline  ? "online_status_div" : "offline_status_div"}></div>
            
        
    );
}

export default OnlineStatus;
