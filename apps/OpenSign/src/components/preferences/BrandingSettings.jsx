import { useMemo, useState } from "react";
import Parse from "parse";
import { useDispatch, useSelector } from "react-redux";
import { setTenantInfo, setLoader, setAlertInfo } from "../../redux/reducers/userReducer";

export default function BrandingSettings() {
  const dispatch = useDispatch();
  const tenantInfo = useSelector((state) => state.user.tenantInfo);
  const [preview, setPreview] = useState("");

  const currentLogo = useMemo(() => {
    // Tenant Logo is stored as a URL string in partners_Tenant.Logo
    return tenantInfo?.Logo || "";
  }, [tenantInfo]);

  const showAlert = (type, msg) => {
    dispatch(setAlertInfo({ type, msg }));
    setTimeout(() => dispatch(setAlertInfo({ type: "success", msg: "" })), 2000);
  };

  const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const onPickLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic safety checks
    if (!file.type.startsWith("image/")) {
      showAlert("danger", "Please select an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showAlert("danger", "Please use an image smaller than 2MB.");
      return;
    }

    dispatch(setLoader(true));
    try {
      const dataUrl = await fileToDataUrl(file);
      setPreview(dataUrl);

      // Parse.File expects the raw base64 portion (no data: prefix)
      const base64 = dataUrl.split(",")[1] || "";
      const parseFile = new Parse.File(file.name, { base64 });
      await parseFile.save();
      const logoUrl = parseFile.url();

      if (!tenantInfo?.objectId) {
        throw new Error("Tenant not loaded yet. Please refresh and try again.");
      }

      const domain = window.location.host;
      const updatedTenant = await Parse.Cloud.run("updatetenant", {
        tenantId: tenantInfo.objectId,
        details: {
          Logo: logoUrl,
          Domain: domain,
        },
      });

      // Update redux cache
      dispatch(setTenantInfo({ ...(tenantInfo || {}), ...(updatedTenant || {}), Logo: logoUrl, Domain: domain }));

      // Update local cached logo if present
      localStorage.setItem("appLogo", logoUrl);

      showAlert("success", "Logo updated.");
    } catch (err) {
      console.error("Logo update failed", err);
      showAlert("danger", err?.message || "Failed to update logo.");
    } finally {
      dispatch(setLoader(false));
      // allow re-picking same file
      if (e?.target) e.target.value = "";
    }
  };

  return (
    <div className="mb-6">
      <h2 className="text-[14px] mb-[0.7rem] font-medium">Branding</h2>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-[180px] h-[56px] bg-base-200 rounded-md flex items-center justify-center overflow-hidden border border-base-300">
            {(preview || currentLogo) ? (
              <img
                src={preview || currentLogo}
                alt="Company logo"
                className="object-contain h-full w-full"
              />
            ) : (
              <span className="text-xs text-base-content/60">No logo set</span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="op-btn op-btn-primary op-btn-sm w-fit cursor-pointer">
              Change logo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPickLogo}
              />
            </label>
            <div className="text-xs text-base-content/60">
              Recommended: PNG/SVG, max 2MB.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}




