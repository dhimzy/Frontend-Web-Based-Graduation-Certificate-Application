import React from 'react';
import { Switch, Space } from 'antd';
import { useModel } from '@umijs/max';
import { EyeFilled } from '@ant-design/icons';

const getThemeTokens = (theme: 'light' | 'dark') => ({
  light: {
    header: {
      colorBgHeader: '#FFFFFF',
    },
    sider: {
      colorMenuBackground: '#FFFFFF',
    },
    bgLayout: '#f2f1f0',
  },
  dark: {
    header: {
      colorBgHeader: '#fff',
    },
    sider: {
      colorMenuBackground: '#fff',
    },
    bgLayout: '#eddeca',
  },
})[theme];

const ThemeSwitcher: React.FC = () => {
  const { initialState, setInitialState } = useModel('@@initialState');

  const toggleTheme = (checked: boolean) => {
    const newTheme = checked ? 'dark' : 'light';
    setInitialState((s) => ({
      ...s,
      settings: {
        ...s.settings,
        token: getThemeTokens(newTheme)
      }
    }));
  };

  return (
    <Space direction="vertical">
      <Switch
        checkedChildren={<EyeFilled/>}
        unCheckedChildren={"👁️"}
        onChange={toggleTheme}
      />
    </Space>
  );
};

export default ThemeSwitcher;
