import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { SearchableDropdown } from "../components/SearchableDropdown";
import { countryOptions } from "../data/countries";
import { dashboardService } from "../services/dashboard.service";
import {
  buildInternationalPhone,
  normalizeLocalPhone,
  normalizePhoneCountryCode,
  splitPhoneForForm,
  validateFullName,
  validatePhoneSelection
} from "../utils/validation";

export const ProfilePage = () => {
  const [profile, setProfile] = useState({
    fullName: "",
    headline: "",
    country: "Россия",
    city: "",
    phoneCountryCode: "+7",
    phoneLocal: "",
    bio: "",
    skills: ""
  });
  const [isSaving, setIsSaving] = useState(false);

  const selectedCountry = useMemo(
    () =>
      countryOptions.find(
        (item) => item.name.toLowerCase() === profile.country.trim().toLowerCase()
      ),
    [profile.country]
  );

  const availableCities = selectedCountry?.cities || [];
  const countryDropdownOptions = useMemo(
    () =>
      countryOptions.map((country) => ({
        value: country.name,
        label: country.name,
        hint: country.dialCode
      })),
    []
  );
  const cityDropdownOptions = useMemo(
    () => availableCities.map((city) => ({ value: city, label: city })),
    [availableCities]
  );
  const phoneCodeDropdownOptions = useMemo(
    () =>
      countryOptions.map((country) => ({
        value: country.dialCode,
        label: country.dialCode,
        hint: country.name
      })),
    []
  );

  useEffect(() => {
    const load = async () => {
      const data = await dashboardService.userProfile();
      const phoneParts = splitPhoneForForm(data.phone, data.phoneCountryCode);

      setProfile({
        fullName: data.fullName || "",
        headline: data.headline || "",
        country: data.country || "Россия",
        city: data.city || "",
        phoneCountryCode: phoneParts.phoneCountryCode || data.phoneCountryCode || "+7",
        phoneLocal: phoneParts.phoneLocal || "",
        bio: data.bio || "",
        skills: (data.skills || []).join(", ")
      });
    };

    void load();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="panel p-8">
        <h1 className="font-display text-4xl font-bold">Настройки профиля</h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Выбирай страну, город и код телефона через списки с поиском. Для крупных стран список городов сильно расширен.
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Если нужного города нет в подсказках, его все равно можно вписать вручную.
        </p>

        <form
          className="mt-8 grid gap-4 sm:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();

            const fullNameError = validateFullName(profile.fullName);
            if (fullNameError) {
              toast.error(fullNameError);
              return;
            }

            const phoneError = validatePhoneSelection(profile.phoneCountryCode, profile.phoneLocal);
            if (phoneError) {
              toast.error(phoneError);
              return;
            }

            if (!profile.country.trim()) {
              toast.error("Выбери страну");
              return;
            }

            if (!selectedCountry) {
              toast.error("Выбери страну из списка");
              return;
            }

            if (!profile.city.trim()) {
              toast.error("Укажи город");
              return;
            }

            if (
              !countryOptions.some((country) => country.dialCode === profile.phoneCountryCode.trim())
            ) {
              toast.error("Выбери код страны из списка");
              return;
            }

            setIsSaving(true);

            try {
              const normalizedCode = normalizePhoneCountryCode(profile.phoneCountryCode);
              const normalizedLocal = normalizeLocalPhone(profile.phoneLocal);
              const data = await dashboardService.updateProfile({
                fullName: profile.fullName.trim(),
                headline: profile.headline.trim(),
                country: selectedCountry.name,
                city: profile.city.trim(),
                phoneCountryCode: normalizedCode || undefined,
                phone: buildInternationalPhone(normalizedCode, normalizedLocal) || undefined,
                bio: profile.bio.trim(),
                skills: profile.skills
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
              });

              const phoneParts = splitPhoneForForm(data.phone, data.phoneCountryCode);

              setProfile({
                fullName: data.fullName || "",
                headline: data.headline || "",
                country: data.country || "Россия",
                city: data.city || "",
                phoneCountryCode: phoneParts.phoneCountryCode || data.phoneCountryCode || "+7",
                phoneLocal: phoneParts.phoneLocal || "",
                bio: data.bio || "",
                skills: (data.skills || []).join(", ")
              });
              toast.success("Профиль сохранен");
            } catch (error) {
              const message = axios.isAxiosError(error)
                ? error.response?.data?.message || "Не удалось сохранить профиль"
                : "Не удалось сохранить профиль";
              toast.error(message);
            } finally {
              setIsSaving(false);
            }
          }}
        >
          <input
            className="input"
            placeholder="Имя и фамилия"
            value={profile.fullName}
            onChange={(event) => setProfile({ ...profile, fullName: event.target.value })}
          />

          <input
            className="input"
            placeholder="Краткий заголовок"
            value={profile.headline}
            onChange={(event) => setProfile({ ...profile, headline: event.target.value })}
          />

          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
            <SearchableDropdown
              value={profile.country}
              options={countryDropdownOptions}
              placeholder="Выбери страну"
              searchPlaceholder="Найти страну"
              emptyText="Страна не найдена"
              onChange={(nextCountry) => {
                const nextCountryOption = countryOptions.find(
                  (item) => item.name.toLowerCase() === nextCountry.trim().toLowerCase()
                );

                setProfile({
                  ...profile,
                  country: nextCountry,
                  city:
                    nextCountryOption &&
                    !nextCountryOption.cities?.some(
                      (city) => city.toLowerCase() === profile.city.trim().toLowerCase()
                    )
                      ? ""
                      : profile.city,
                  phoneCountryCode: nextCountryOption?.dialCode || profile.phoneCountryCode
                });
              }}
            />

            <SearchableDropdown
              value={profile.city}
              options={cityDropdownOptions}
              placeholder="Выбери город"
              searchPlaceholder={
                availableCities.length ? "Найти город" : "Сначала выбери страну"
              }
              emptyText="Город не найден"
              allowCustomValue
              customValueLabel="Использовать свой город"
              disabled={!selectedCountry}
              onChange={(nextCity) => setProfile({ ...profile, city: nextCity })}
            />
          </div>

          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-[240px_1fr]">
            <SearchableDropdown
              value={profile.phoneCountryCode}
              options={phoneCodeDropdownOptions}
              placeholder="Код страны"
              searchPlaceholder="Найти код или страну"
              emptyText="Код не найден"
              onChange={(nextCode) =>
                setProfile({
                  ...profile,
                  phoneCountryCode: nextCode
                })
              }
            />

            <input
              className="input"
              placeholder="Локальный номер"
              inputMode="tel"
              value={profile.phoneLocal}
              onChange={(event) =>
                setProfile({
                  ...profile,
                  phoneLocal: event.target.value
                })
              }
            />
          </div>

          <input
            className="input sm:col-span-2"
            placeholder="Навыки через запятую"
            value={profile.skills}
            onChange={(event) => setProfile({ ...profile, skills: event.target.value })}
          />

          <textarea
            className="input min-h-36 sm:col-span-2"
            placeholder="О себе"
            value={profile.bio}
            onChange={(event) => setProfile({ ...profile, bio: event.target.value })}
          />

          <div className="sm:col-span-2 rounded-2xl border border-pine/10 bg-white/60 p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
            <div className="font-semibold text-ink dark:text-white">Как это сохранится</div>
            <div className="mt-2">
              {profile.country || "Страна не указана"}
              {profile.city ? `, ${profile.city}` : ""}
            </div>
            <div className="mt-1">
              {(selectedCountry?.dialCode || profile.phoneCountryCode || "+7")}{" "}
              {normalizeLocalPhone(profile.phoneLocal) || "номер не указан"}
            </div>
          </div>

          <button
            type="submit"
            className="button-primary sm:col-span-2 sm:w-fit"
            disabled={isSaving}
          >
            {isSaving ? "Сохраняем..." : "Сохранить профиль"}
          </button>
        </form>
      </div>
    </div>
  );
};
