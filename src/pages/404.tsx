import { history, useIntl } from '@umijs/max';
import { Button, Result } from 'antd';
import React from 'react';

const NoFoundPage: React.FC = () => (
  <Result
    status="404"
    title="404"
    subTitle={"Mohon maaf, sepertinya halaman yang anda tuju tidak ada"}
    extra={
      <Button type="primary" onClick={() => history.push('/')}>
        {"Kembali"}
      </Button>
    }
  />
);

export default NoFoundPage;
