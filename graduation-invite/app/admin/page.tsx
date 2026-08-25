import type { Metadata } from "next";
import { connection } from "next/server";

import { createGuestAction, deleteGuestAction, updateGuestAction } from "@/app/admin/actions";
import AdminSubmitButton from "@/components/AdminSubmitButton";
import CopyInviteLinkButton from "@/components/CopyInviteLinkButton";
import GuestStatusSelect from "@/components/GuestStatusSelect";
import { requireAdminRequest } from "@/lib/admin-auth-server";
import { getGuestInviteUrl, readGuestStoreForAdmin } from "@/lib/guests";

export const metadata: Metadata = {
  title: "Quản lý khách mời | Thành Nam & Quỳnh Anh",
  description: "Quản lý khách mời thiệp cưới.",
};

const guestFields = ["Tên khách mời", "Trạng thái", "Link mời", "Thao tác"];

export default async function AdminPage() {
  await requireAdminRequest();
  await connection();
  const guestStore = await readGuestStoreForAdmin();

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-[linear-gradient(180deg,#eef1ec_0%,#e5e9e4_100%)] px-4 py-8 font-[family-name:var(--font-noto-serif)] font-normal sm:px-6 sm:py-12">
      <main aria-label="Quản lý khách mời" className="mx-auto flex min-w-0 w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-5 border-b border-[#c8d0c9] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-cinzel)] text-[10px] font-semibold tracking-[0.2em] text-[#68766d]">Thiệp cưới Thành Nam & Quỳnh Anh</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#263b2f] sm:text-4xl">Quản lý khách mời</h1>
          </div>
          <p className="text-sm text-[#68766d]">
            <span className="font-[family-name:var(--font-cinzel)] text-lg font-semibold text-[#344b3c]">{guestStore.total}</span>{" "}
            khách mời
          </p>
        </header>

        {guestStore.unavailable ? (
          <p role="status" className="rounded-[16px] border border-[#d9c998] bg-[#fff8df] px-5 py-4 text-sm leading-6 text-[#6b5422]">Chưa thể kết nối danh sách khách mời. Hãy kiểm tra cấu hình Supabase rồi thử lại.</p>
        ) : null}

        <section className="rounded-[16px] border border-white/80 bg-white/88 p-5 shadow-[0_22px_60px_rgba(37,58,46,0.08)] backdrop-blur-sm sm:p-7">
          <h2 className="text-xl font-semibold text-[#263b2f]">
            Thêm khách mời
          </h2>

          <form action={createGuestAction} className="mt-6 grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <label className="block min-w-0">
              <span className="text-sm font-semibold text-[#5e6b62]">
                Tên khách mời
              </span>
              <input
                name="name"
                placeholder="Nguyễn Văn A"
                required
                maxLength={120}
                autoComplete="name"
                className="mt-2 min-h-12 w-full min-w-0 rounded-[12px] border border-[#cbd3cc] bg-white px-4 py-3 text-sm text-[#26322b] outline-none transition focus:border-[#344b3c] focus:ring-2 focus:ring-[#344b3c]/15"
              />
            </label>

            <AdminSubmitButton
              pendingText="Đang tạo..."
              className="min-h-12 cursor-pointer whitespace-nowrap rounded-[12px] bg-[#344b3c] px-5 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#263b2f] active:scale-[0.98] md:min-w-[168px]"
            >
              Tạo khách mời
            </AdminSubmitButton>
          </form>
        </section>

        <section className="min-w-0 rounded-[16px] border border-white/80 bg-white/88 p-5 shadow-[0_22px_60px_rgba(37,58,46,0.08)] backdrop-blur-sm sm:p-7">
          <h2 className="text-xl font-semibold text-[#263b2f]">Danh sách khách mời</h2>

          <div className="mt-6 min-w-0 overflow-hidden rounded-[16px] border border-[#d6ddd7] bg-white">
            <div className="hidden grid-cols-[minmax(180px,1.1fr)_150px_minmax(220px,1.4fr)_auto] gap-4 bg-[#f2f5f2] px-5 py-3 text-[11px] font-semibold text-[#68766d] md:grid">
              {guestFields.map((field) => (
                <span key={field}>{field}</span>
              ))}
            </div>

            {guestStore.data.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <p className="text-sm font-semibold text-[#4d5c52]">
                  {guestStore.unavailable ? "Dữ liệu chưa sẵn sàng" : "Chưa có dữ liệu khách mời"}
                </p>
                <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-6 text-[#77847b]">
                  {guestStore.unavailable ? "Kết nối lại Supabase để tiếp tục quản lý danh sách." : "Thêm vị khách đầu tiên bằng biểu mẫu phía trên."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#dfe4df]">
                {guestStore.data.map((guest) => {
                  const inviteLink = getGuestInviteUrl(guest.id);
                  const guestRowKey = `${guest.id}-${guest.status}`;
                  const guestNameId = `guest-name-${guest.id}`;

                  return (
                    <form
                      key={guestRowKey}
                      action={updateGuestAction}
                      aria-label={`Cập nhật khách mời ${guest.name}`}
                      className="grid min-w-0 gap-4 px-4 py-5 md:grid-cols-[minmax(180px,1.1fr)_150px_minmax(220px,1.4fr)_auto] md:items-start md:px-5"
                    >
                      <input type="hidden" name="id" value={guest.id} />

                      <label className="min-w-0" htmlFor={guestNameId}>
                        <span className="mb-2 block text-xs font-semibold text-[#68766d] md:sr-only">Tên khách mời</span>
                        <input
                          id={guestNameId}
                          name="name"
                          defaultValue={guest.name}
                          required
                          maxLength={120}
                          className="min-h-11 w-full min-w-0 rounded-[12px] border border-[#cbd3cc] bg-white px-3 py-2 text-sm text-[#26322b] outline-none transition focus:border-[#344b3c] focus:ring-2 focus:ring-[#344b3c]/15"
                        />
                      </label>

                      <div className="min-w-0">
                        <span className="mb-2 block text-xs font-semibold text-[#68766d] md:sr-only">Trạng thái</span>
                        <GuestStatusSelect
                          key={guestRowKey}
                          name="status"
                          defaultValue={guest.status}
                        />
                      </div>

                      <div className="min-w-0">
                        <span className="mb-2 block text-xs font-semibold text-[#68766d] md:sr-only">Link mời</span>
                        <div className="min-h-11 min-w-0 rounded-[12px] bg-[#f2f5f2] px-3 py-2.5 text-xs break-all text-[#59675e]">
                          {inviteLink}
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-wrap gap-2 md:justify-end">
                        <CopyInviteLinkButton link={inviteLink} />
                        <AdminSubmitButton pendingText="Đang lưu..." className="min-h-10 cursor-pointer whitespace-nowrap rounded-[12px] bg-[#344b3c] px-3 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
                          Lưu
                        </AdminSubmitButton>
                        <AdminSubmitButton formAction={deleteGuestAction} pendingText="Đang xoá..." className="min-h-10 cursor-pointer whitespace-nowrap rounded-[12px] border border-[#e5b8b8] px-3 py-2 text-xs font-semibold text-[#a13b3b] transition-transform hover:-translate-y-0.5 hover:bg-[#fff4f4] active:scale-[0.98]">
                          Xoá
                        </AdminSubmitButton>
                      </div>
                    </form>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
