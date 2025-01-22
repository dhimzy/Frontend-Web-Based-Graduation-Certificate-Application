import moment from "moment";


export const formatTanggal = (tanggal) => {
  return moment(tanggal).format('DD MMMM YYYY, HH:mm:ss');
};
