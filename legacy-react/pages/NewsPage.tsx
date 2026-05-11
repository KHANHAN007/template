// LEGACY REACT COMPONENT
// Convert this to Thymeleaf template
// DO NOT use React in final system

import { Result } from 'antd';

const NewsPage = () => {
    return (
        <div style={{ padding: '100px 0', minHeight: '100vh' }}>
            <Result
                status="info"
                title="Tin tức"
                subTitle="Trang tin tức đang được phát triển"
            />
        </div>
    );
};

export default NewsPage;
