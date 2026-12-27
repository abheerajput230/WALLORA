import SignatureFrameAndAdminSection from '@/components/SignatureFrameAndAdminSection';

const AdminRatesPage = () => {
  return (
    <div className="min-h-[75vh] bg-[#0B0B0C] flex flex-col justify-center">
      <SignatureFrameAndAdminSection adminOnly />
    </div>
  );
};

export default AdminRatesPage;
