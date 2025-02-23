import React from 'react';
import { Switch, Space } from 'antd';
import { useModel } from '@umijs/max';
import { EyeFilled } from '@ant-design/icons';

const getThemeTokens = (theme: 'light' | 'dark') => ({
  light: {
    header: {
      colorBgHeader: '#0079BD',
      colorTextMenuSecondary: '#0079BD',
      colorTextMenu: '#0079BD',
      colorTextMenuActive: '#0079BD',
      colorTextMenuSelected: '#0079BD',
      colorTextMenuHover: '#0079BD',
    },
    sider: {
      colorMenuBackground: '#FFFFFF',
    },
    bgLayout: "#ECEEF6",
  },
  dark: {
    header: {
      colorBgHeader: '#0079BD',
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
        checkedChildren={<EyeFilled />}
        unCheckedChildren={"👁️"}
        onChange={toggleTheme}
      />
    </Space>
  );
};

export default ThemeSwitcher;
