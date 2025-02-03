import { Link } from '@umijs/max';
import { Button, Result } from "antd"

export const Page403 = () => {
  return (
    <Result
      status="403"
      title="403"
      subTitle="Maaf, sepertinya kamu tidak memiliki akses ke halaman ini."
      extra={
        <Link to="/">
          <Button type="primary">Kembali</Button>
        </Link>
      }
    />)
}
