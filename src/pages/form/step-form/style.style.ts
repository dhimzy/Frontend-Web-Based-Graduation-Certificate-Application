import { createStyles } from 'antd-style';

const useStyles = createStyles(() => {
  return {
    card: {
      marginBottom: '24px',
    },
    result: {
      maxWidth: '560px',
      margin: '0 auto',
      padding: '24px 0 8px',
    },
    upload: {
      marginTop: '-1px',
      backgroundColor: 'red',
    },
  };
});
export default useStyles;
