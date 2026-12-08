import { Link } from "react-router-dom";
import { BookOpen, CalendarDays, Check, GraduationCap, Layers3, Play, ReceiptText, Palette } from "lucide-react";
import { PublicNav, PublicFooter } from "../../components/PublicLayout.jsx";
import { SupportLinks } from "../../components/SupportLinks.jsx";
import { Button } from "../../components/Primitives.jsx";
import { ErrorState, LoadingBlock } from "../../components/States.jsx";
import { money } from "../../lib/format.js";
import { useI18n } from "../../lib/i18n.jsx";
import { useResource } from "../../lib/hooks.js";
import api from "../../lib/api.js";

const text = {
  en: {
    title: ["Your academy.", "Your classroom."],
    intro:
      "Organise lessons, enrolments and bank-slip payments in one place under your academy’s name.",
    create: "Create your academy",
    find: "Find your academy",
    preview: "Student portal preview",
    previewTitle: "My learning",
    previewTrack: "A/L · Grade 12",
    previewCourse: "Information Technology",
    previewLesson: "Introduction to databases",
    previewTerm: "Theory · Term 1",
    previewClass: "Live classes",
    previewPayment: "Enrollments",
    features: "Run your classes in one place",
    pricing: "Annual academy plans",
    how: "Get started",
    capabilities: [
      [
        Palette,
        "Academy branding",
        "Share a registration link with your academy name, logo and colours.",
      ],
      [
        BookOpen,
        "Organised lessons",
        "Publish recordings and live class links by grade, term and category.",
      ],
      [
        ReceiptText,
        "Bank-slip review",
        "Check payment submissions and approve course access from your dashboard.",
      ],
    ],
  },
  si: {
    title: ["ඔබේ ඇකඩමිය.", "ඔබේ පන්ති කාමරය."],
    intro:
      "ඔබේ ඇකඩමියේ නමින් පාඩම්, ලියාපදිංචි කිරීම් සහ බැංකු රිසිට්පත් එකම තැනක කළමනාකරණය කරන්න.",
    create: "ඇකඩමියක් සාදන්න",
    find: "ඇකඩමිය සොයන්න",
    preview: "සිසු ද්වාරයේ පෙරදසුන",
    previewTitle: "මගේ පාඩම්",
    previewTrack: "උසස් පෙළ · 12 ශ්‍රේණිය",
    previewCourse: "තොරතුරු තාක්ෂණය",
    previewLesson: "දත්ත සමුදා හැඳින්වීම",
    previewTerm: "සිද්ධාන්ත · පළමු වාරය",
    previewClass: "සජීවී පන්ති",
    previewPayment: "ලියාපදිංචි වීම්",
    features: "පන්ති එකම තැනක",
    pricing: "වාර්ෂික ඇකඩමි සැලසුම්",
    how: "ආරම්භ කරන්න",
    capabilities: [
      [
        Palette,
        "ඇකඩමියේ අනන්‍යතාව",
        "ඇකඩමියේ නම, ලාංඡනය සහ වර්ණ සහිත ලියාපදිංචි සබැඳිය බෙදාගන්න.",
      ],
      [
        BookOpen,
        "පිළිවෙළට පාඩම්",
        "ශ්‍රේණිය, වාරය සහ වර්ගය අනුව වීඩියෝ සහ සජීවී පන්ති ප්‍රකාශ කරන්න.",
      ],
      [
        ReceiptText,
        "රිසිට්පත් පරීක්ෂාව",
        "ගෙවීම් පරීක්ෂා කර පාඨමාලා ප්‍රවේශයට අනුමැතිය දෙන්න.",
      ],
    ],
  },
};

function PortalPreview({ copy }) {
  return (
    <figure className="portal-preview-3d m-0 min-w-0">
      <figcaption className="mb-3 text-sm font-medium text-indigo-100">{copy.preview}</figcaption>
      <div className="v7-preview-frame grid grid-cols-[3.25rem_1fr] sm:grid-cols-[4rem_1fr]">
        <div className="grid content-start justify-items-center gap-5 bg-[#171a36] py-5 text-indigo-200" aria-hidden="true">
          <span className="grid size-8 place-items-center rounded-xl bg-indigo-500 text-white"><GraduationCap size={18} /></span>
          <BookOpen size={18} />
          <CalendarDays size={18} />
          <ReceiptText size={18} />
        </div>
        <div className="min-w-0 bg-[#fafaff] p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <strong className="text-lg tracking-tight sm:text-xl">{copy.previewTitle}</strong>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-800">{copy.previewTrack}</span>
          </div>
          <div className="v7-preview-art relative grid min-h-38 content-end overflow-hidden rounded-2xl p-4 text-white sm:min-h-46 sm:p-6">
            <div className="absolute -top-4 right-0 size-44 rotate-12 rounded-[2.25rem] border border-white/25 bg-white/8" aria-hidden="true" />
            <div className="absolute top-5 right-6 grid size-15 rotate-8 place-items-center rounded-2xl border border-white/35 bg-white/20 sm:top-7 sm:right-9 sm:size-19" aria-hidden="true">
              <Layers3 size={30} />
            </div>
            <div className="relative max-w-[68%]">
              <span className="text-xs font-semibold text-indigo-100">{copy.previewTerm}</span>
              <strong className="mt-1 block text-lg leading-tight sm:text-2xl">{copy.previewCourse}</strong>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-indigo-100 text-indigo-700"><Play size={14} /></span>
            <strong className="text-sm leading-tight">{copy.previewLesson}</strong>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-medium sm:gap-3 sm:text-sm">
            <span className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5"><CalendarDays size={15} />{copy.previewClass}</span>
            <span className="flex flex-wrap items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-emerald-900"><Check size={15} />{copy.previewPayment}</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

export default function Landing() {
  const { lang } = useI18n();
  const copy = text[lang] || text.en;
  const plans = useResource(() => api.get("/public/plans"));
  return (
    <div className="landing v7-home">
      <div className="v7-hero">
        <PublicNav />
        <main className="container-wide grid items-center gap-10 py-13 sm:py-16 lg:grid-cols-[1.02fr_1fr] lg:gap-12 lg:py-21 xl:gap-20">
          <div>
            <h1 className="v7-home-heading">
              <span className="block">{copy.title[0]}</span>
              <span className="block text-[#bdb1ff]">{copy.title[1]}</span>
            </h1>
            <p className="mt-6 mb-0 max-w-115 text-base leading-relaxed text-slate-200 sm:text-lg">{copy.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button as={Link} to="/register/teacher" size="lg">{copy.create}</Button>
              <Button as={Link} to="/academies" variant="outline-light" size="lg">{copy.find}</Button>
            </div>
          </div>
          <PortalPreview copy={copy} />
        </main>
      </div>

      <section id="capabilities" className="landing-light section">
        <div className="container-wide">
          <div id="roles" className="section-head">
            <h2>{copy.features}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {copy.capabilities.map(([Icon, title, description]) => (
              <article className="v7-feature" key={title}>
                <span className="icon-tile">
                  <Icon />
                </span>
                <h3 className="mt-4 mb-2 text-lg font-semibold">{title}</h3>
                <p className="m-0 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="landing-light section home-pricing">
        <div className="container-wide">
          <div className="section-head">
            <h2>{copy.pricing}</h2>
          </div>
          {plans.loading ? (
            <LoadingBlock rows={3} />
          ) : plans.error ? (
            <ErrorState error={plans.error} onRetry={plans.reload} />
          ) : plans.data?.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {plans.data.map((plan) => (
                <article key={plan.id} className="v7-feature">
                  <h3>{plan.name}</h3>
                  <p className="home-price">
                    {money(plan.annualPrice, plan.currency)}{" "}
                    <small>/ year</small>
                  </p>
                  <ul className="home-limits">
                    <li>{plan.maxStudents ?? "Unlimited"} students</li>
                    <li>{plan.maxCourses ?? "Unlimited"} courses</li>
                    <li>
                      {plan.maxAssistants ?? "Unlimited"} active assistants
                    </li>
                  </ul>
                  {plan.features?.filter(
                    (feature) =>
                      !/^(?:up to |unlimited )?\d*\s*(students|courses|assistants|active assistants)$/i.test(
                        feature,
                      ),
                  ).length > 0 && (
                    <ul className="home-limits">
                      {plan.features
                        .filter(
                          (feature) =>
                            !/^(?:up to |unlimited )?\d*\s*(students|courses|assistants|active assistants)$/i.test(
                              feature,
                            ),
                        )
                        .map((feature, index) => (
                          <li key={index}>{feature}</li>
                        ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p>Contact the platform team for available plans.</p>
          )}
        </div>
      </section>

      <section id="how" className="landing-light section">
        <div className="container-wide">
          <div className="section-head">
            <h2>{copy.how}</h2>
          </div>
          <div className="row task-actions">
            <Button as={Link} to="/register/teacher">
              {copy.create}
            </Button>
            <Button as={Link} to="/academies" variant="secondary">
              {copy.find}
            </Button>
          </div>
        </div>
      </section>
      <section id="contact" className="landing-light section">
        <div className="container-wide">
          <div className="v7-feature grid gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Contact ZAVLEA</h2>
              <p className="mt-2 mb-0 text-slate-600">Help with academy registration, plans and payments.</p>
            </div>
            <SupportLinks />
          </div>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
