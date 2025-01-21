import { Redirect } from 'umi';
import { useAccess } from 'umi';

const PublicRoute: React.FC = (props) => {
  const { children } = props;
  return <>{children}</>;
};

export default PublicRoute;
