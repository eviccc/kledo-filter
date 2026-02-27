import { useLoaderData, useSearchParams, useNavigate } from "react-router-dom";
import {
  GlobeIcon,
  MapIcon,
  BuildingIcon,
  PinIcon,
  ChevronDownIcon,
  ResetIcon,
  ArrowDownIcon,
  ChevronRightIcon,
} from "./icons";

// ── Types

interface Province {
  id: number;
  name: string;
}
interface Regency {
  id: number;
  name: string;
  province_id: number;
}
interface District {
  id: number;
  name: string;
  regency_id: number;
}
interface RegionsData {
  provinces: Province[];
  regencies: Regency[];
  districts: District[];
}

// ── Loader

// eslint-disable-next-line react-refresh/only-export-components
export async function loader(): Promise<RegionsData> {
  const res = await fetch("/data/indonesia_regions.json");
  if (!res.ok) throw new Error("Gagal memuat data wilayah");
  return res.json();
}

// ── Select Dropdown Component

interface SelectProps {
  name: string;
  value: number | "";
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled?: boolean;
  placeholder: string;
  icon: React.ReactNode;
  options: { id: number; name: string }[];
}

function SelectDropdown({
  name,
  value,
  onChange,
  disabled,
  placeholder,
  icon,
  options,
}: SelectProps) {
  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        {icon}
      </div>
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={[
          "w-full appearance-none",
          "border border-gray-200 rounded-2xl",
          "pl-9 pr-9 py-[10px]",
          "text-[13px] text-gray-700 bg-white",
          "focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300",
          "transition-all cursor-pointer",
          disabled
            ? "text-gray-300 cursor-not-allowed bg-gray-50 border-gray-100"
            : "",
        ].join(" ")}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <ChevronDownIcon />
      </div>
    </div>
  );
}

// ── Main Component

export default function FilterPage() {
  const { provinces, regencies, districts } = useLoaderData() as RegionsData;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Baca state dari URL — persist saat refresh tanpa localStorage
  const provinceId = searchParams.get("province")
    ? Number(searchParams.get("province"))
    : null;
  const regencyId = searchParams.get("regency")
    ? Number(searchParams.get("regency"))
    : null;
  const districtId = searchParams.get("district")
    ? Number(searchParams.get("district"))
    : null;

  // Objek terpilih
  const selectedProvince = provinces.find((p) => p.id === provinceId) ?? null;
  const selectedRegency = regencies.find((r) => r.id === regencyId) ?? null;
  const selectedDistrict = districts.find((d) => d.id === districtId) ?? null;

  // Cascading filter
  const filteredRegencies = provinceId
    ? regencies.filter((r) => r.province_id === provinceId)
    : [];
  const filteredDistricts = regencyId
    ? districts.filter((d) => d.regency_id === regencyId)
    : [];

  // Handlers — navigasi ubah URL, bukan state lokal
  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    navigate(val ? `?province=${val}` : "?");
  };

  const handleRegencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    navigate(
      val ? `?province=${provinceId}&regency=${val}` : `?province=${provinceId}`
    );
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    navigate(
      val
        ? `?province=${provinceId}&regency=${regencyId}&district=${val}`
        : `?province=${provinceId}&regency=${regencyId}`
    );
  };

  // Breadcrumb items
  const breadcrumbs = [
    { label: "Indonesia" },
    ...(selectedProvince ? [{ label: selectedProvince.name }] : []),
    ...(selectedRegency ? [{ label: selectedRegency.name }] : []),
    ...(selectedDistrict ? [{ label: selectedDistrict.name }] : []),
  ];

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        background: "#f2f2ed",
      }}
    >
      {/* ── SIDEBAR  */}
      <aside className="w-[300px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-[18px] border-b border-gray-100">
          <div className="w-[34px] h-[34px] rounded-full bg-blue-50 flex items-center justify-center text-blue-400">
            <GlobeIcon />
          </div>
          <span className="text-[15px] font-semibold text-gray-800">
            Frontend Assessment
          </span>
        </div>

        {/* Filters */}
        <div className="flex-1 px-6 pt-8 pb-4 flex flex-col gap-6">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-gray-400 uppercase -mb-1">
            Filter Wilayah
          </p>

          {/* Provinsi */}
          <div className="flex flex-col gap-[7px]">
            <label className="text-[10px] font-bold tracking-[0.14em] text-gray-500 uppercase">
              Provinsi
            </label>
            <SelectDropdown
              name="province"
              value={provinceId ?? ""}
              onChange={handleProvinceChange}
              placeholder="Pilih Provinsi"
              icon={<MapIcon />}
              options={provinces}
            />
          </div>

          {/* Kota/Kabupaten */}
          <div className="flex flex-col gap-[7px]">
            <label className="text-[10px] font-bold tracking-[0.14em] text-gray-500 uppercase">
              Kota/Kabupaten
            </label>
            <SelectDropdown
              name="regency"
              value={regencyId ?? ""}
              onChange={handleRegencyChange}
              disabled={!provinceId}
              placeholder="Pilih Kota/Kabupaten"
              icon={<BuildingIcon />}
              options={filteredRegencies}
            />
          </div>

          {/* Kecamatan */}
          <div className="flex flex-col gap-[7px]">
            <label className="text-[10px] font-bold tracking-[0.14em] text-gray-500 uppercase">
              Kecamatan
            </label>
            <SelectDropdown
              name="district"
              value={districtId ?? ""}
              onChange={handleDistrictChange}
              disabled={!regencyId}
              placeholder="Pilih Kecamatan"
              icon={<PinIcon />}
              options={filteredDistricts}
            />
          </div>
        </div>

        {/* Reset button */}
        <div className="px-6 py-4">
          <button
            type="button"
            onClick={() => navigate("?")}
            className="w-full flex items-center justify-center gap-2
                       border border-blue-400 rounded-2xl
                       py-[10px]
                       text-[12px] font-bold tracking-[0.18em] text-blue-500
                       hover:bg-blue-50 active:bg-blue-100
                       transition-colors duration-150"
          >
            <ResetIcon />
            RESET
          </button>
        </div>
      </aside>

      {/* ── KANAN  */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-gray-100 px-8 py-[13px]">
          <nav>
            <ol className="breadcrumb flex items-center gap-[6px] flex-wrap">
              {breadcrumbs.map((crumb, i) => (
                <li key={i} className="flex items-center gap-[6px]">
                  {i > 0 && (
                    <span className="text-gray-300">
                      <ChevronRightIcon />
                    </span>
                  )}
                  <span
                    className={
                      i === breadcrumbs.length - 1
                        ? "text-[13px] font-semibold text-blue-500"
                        : "text-[13px] text-gray-400"
                    }
                  >
                    {crumb.label}
                  </span>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Main */}
        <main
          className="flex-1 flex items-center justify-center overflow-auto"
          style={{ background: "#f2f2ed" }}
        >
          {!selectedProvince ? (
            <p className="text-gray-300 text-[15px]">
              Pilih provinsi untuk memulai
            </p>
          ) : (
            <div className="flex flex-col items-center gap-10 py-16 px-8 w-full max-w-2xl">
              {/* Provinsi */}
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.22em] text-blue-300 uppercase mb-4">
                  Provinsi
                </p>
                <h1
                  className="font-black text-gray-900 leading-none"
                  style={{ fontSize: "72px", letterSpacing: "-1px" }}
                >
                  {selectedProvince.name}
                </h1>
              </div>

              {/* Arrow + Kota */}
              {selectedRegency && (
                <>
                  <span className="text-gray-300">
                    <ArrowDownIcon />
                  </span>
                  <div className="text-center">
                    <p className="text-[11px] font-bold tracking-[0.22em] text-blue-300 uppercase mb-4">
                      Kota / Kabupaten
                    </p>
                    <h2
                      className="font-black text-gray-900 leading-none"
                      style={{ fontSize: "64px", letterSpacing: "-0.5px" }}
                    >
                      {selectedRegency.name}
                    </h2>
                  </div>
                </>
              )}

              {/* Arrow + Kecamatan */}
              {selectedDistrict && (
                <>
                  <span className="text-gray-300">
                    <ArrowDownIcon />
                  </span>
                  <div className="text-center">
                    <p className="text-[11px] font-bold tracking-[0.22em] text-blue-300 uppercase mb-4">
                      Kecamatan
                    </p>
                    <h3
                      className="font-black text-gray-900 leading-none"
                      style={{ fontSize: "64px", letterSpacing: "-0.5px" }}
                    >
                      {selectedDistrict.name}
                    </h3>
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
