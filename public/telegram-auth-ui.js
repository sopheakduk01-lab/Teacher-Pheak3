(function () {
  if (typeof window === "undefined") return;

  const getToken = () => {
    try {
      return window.__teacherAuth && typeof window.__teacherAuth.getToken === "function"
        ? window.__teacherAuth.getToken()
        : null;
    } catch {
      return null;
    }
  };

  const makeHeaders = (jsonBody) => {
    const h = { "X-Requested-With": "XMLHttpRequest" };
    if (jsonBody) h["Content-Type"] = "application/json";
    const tok = getToken();
    if (tok) h["Authorization"] = "Bearer " + tok;
    return h;
  };

  const tgApi = {
    async getConfig() {
      const res = await fetch("/api/auth/telegram/config", {
        credentials: "same-origin",
        headers: makeHeaders(false)
      });
      return res.json().catch(() => ({ configured: false, botUsername: null }));
    },
    async createChallenge(mode) {
      const res = await fetch("/api/auth/telegram/challenge", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({ mode: mode === "link" ? "link" : "login" })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const err = new Error(data.error || "មិនអាចបង្កើតតំណភ្ជាប់ Telegram បានទេ!");
        err.code = data.code || "";
        err.status = res.status;
        throw err;
      }
      return data;
    },
    async pollChallenge(challengeId) {
      const res = await fetch("/api/auth/telegram/challenge/" + encodeURIComponent(challengeId), {
        credentials: "same-origin",
        headers: makeHeaders(false)
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, statusCode: res.status, ...data };
    },
    async completeChallenge({ challengeId, rememberMe = true, initialBundle }) {
      const res = await fetch("/api/auth/telegram/complete", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({ challengeId, rememberMe, initialBundle })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "បរាជ័យក្នុងការភ្ជាប់គណនី Telegram!");
      }
      return data;
    },
    async unlinkTelegram() {
      const res = await fetch("/api/auth/telegram/unlink", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({})
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "មិនអាចផ្តាច់ Telegram បានទេ!");
      }
      return data;
    },
    async setPassword({ identifier, password }) {
      const res = await fetch("/api/auth/set-password", {
        method: "POST",
        credentials: "same-origin",
        headers: makeHeaders(true),
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "មិនអាចកំណត់ពាក្យសម្ងាត់បានទេ!");
      }
      return data;
    }
  };

  window.__teacherTelegramAuth = tgApi;

  const isSafeTelegramDeepLink = (url) => {
    return typeof url === "string" && /^https:\/\/t\.me\/[a-zA-Z0-9_]{3,64}\?start=tg_[a-f0-9]{24,48}$/.test(url);
  };

  const makeQrDataUrl = (text) => {
    try {
      if (typeof window.qrcode !== "function") return null;
      const qr = window.qrcode(0, "M");
      qr.addData(text);
      qr.make();
      return qr.createDataURL(5, 8);
    } catch {
      return null;
    }
  };

  function TelegramIconSvg(h, className) {
    return h(
      "svg",
      { className: className || "w-4 h-4", viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": "true" },
      h("path", {
        d: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"
      })
    );
  }

  window.__TelegramAuthPanel = function TelegramAuthPanel(props) {
    const React = window.__khmReact;
    if (!React || typeof React.createElement !== "function") return null;
    const h = React.createElement;

    const mode = props.mode === "link" ? "link" : "auth";
    const isDark = props.variant !== "light";
    const authUser = props.authUser || null;
    const rememberMe = props.rememberMe !== false;
    const onShowToast = typeof props.onShowToast === "function" ? props.onShowToast : function () {};
    const onAuthComplete = typeof props.onAuthComplete === "function" ? props.onAuthComplete : function () {};
    const onUserUpdated = typeof props.onUserUpdated === "function" ? props.onUserUpdated : function () {};

    const [loading, setLoading] = React.useState(false);
    const [challenge, setChallenge] = React.useState(null);
    const [qrDataUrl, setQrDataUrl] = React.useState(null);
    const [setupNeeded, setSetupNeeded] = React.useState(false);
    const [errorMsg, setErrorMsg] = React.useState("");
    const [statusMsg, setStatusMsg] = React.useState("");
    const [confirmUnlink, setConfirmUnlink] = React.useState(false);
    const [showPwdForm, setShowPwdForm] = React.useState(false);
    const [newIdentifier, setNewIdentifier] = React.useState("");
    const [newPassword, setNewPassword] = React.useState("");
    const [pwdSaving, setPwdSaving] = React.useState(false);

    React.useEffect(() => {
      setChallenge(null);
      setQrDataUrl(null);
      setErrorMsg("");
      setStatusMsg("");
      setConfirmUnlink(false);
    }, [mode, authUser && authUser.id, authUser && authUser.telegramId]);

    React.useEffect(() => {
      if (!challenge || !challenge.challengeId) return;
      let cancelled = false;
      let timer = null;

      const tick = async () => {
        if (cancelled) return;
        try {
          const poll = await tgApi.pollChallenge(challenge.challengeId);
          if (cancelled) return;
          if (poll.status === "expired" || poll.statusCode === 404) {
            setChallenge(null);
            setQrDataUrl(null);
            setErrorMsg("តំណភ្ជាប់ Telegram ផុតកំណត់ហើយ។ សូមចុចបង្កើតម្តងទៀត!");
            return;
          }
          if (poll.status === "verified") {
            setStatusMsg("បានផ្ទៀងផ្ទាត់ Telegram រួចរាល់! កំពុងភ្ជាប់គណនី...");
            const activeMode = challenge.mode === "link" ? "link" : "login";
            const initialBundle =
              activeMode === "login" && typeof window.__khmExportBundle === "function"
                ? window.__khmExportBundle()
                : undefined;
            const done = await tgApi.completeChallenge({
              challengeId: challenge.challengeId,
              rememberMe,
              initialBundle
            });
            if (cancelled) return;
            setChallenge(null);
            setQrDataUrl(null);
            if (activeMode === "link") {
              if (done.user && window.__teacherAuth && typeof window.__teacherAuth.updateUser === "function") {
                window.__teacherAuth.updateUser(done.user);
              }
              onUserUpdated(done.user);
              onShowToast("បានភ្ជាប់គណនីជាមួយ Telegram ជោគជ័យ! ✅");
            } else {
              if (window.__teacherAuth && typeof window.__teacherAuth.applyExternalLogin === "function") {
                window.__teacherAuth.applyExternalLogin(done);
              }
              await onAuthComplete(done);
            }
            return;
          }
        } catch (err) {
          if (!cancelled) {
            setChallenge(null);
            setQrDataUrl(null);
            setErrorMsg((err && err.message) || "មានបញ្ហាក្នុងការភ្ជាប់ Telegram!");
            return;
          }
        }
        if (!cancelled) {
          timer = setTimeout(tick, 1800);
        }
      };

      timer = setTimeout(tick, 1400);
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }, [challenge && challenge.challengeId]);

    const startChallenge = async () => {
      setErrorMsg("");
      setStatusMsg("");
      setSetupNeeded(false);
      setLoading(true);
      try {
        const res = await tgApi.createChallenge(mode === "link" ? "link" : "login");
        if (!isSafeTelegramDeepLink(res.deepLink)) {
          throw new Error("តំណភ្ជាប់ Telegram Bot មិនត្រឹមត្រូវ!");
        }
        setChallenge({
          challengeId: res.challengeId,
          botUsername: res.botUsername,
          deepLink: res.deepLink,
          expiresAt: res.expiresAt,
          mode: mode === "link" ? "link" : "login"
        });
        setQrDataUrl(makeQrDataUrl(res.deepLink));
      } catch (err) {
        if (err && (err.code === "TELEGRAM_NOT_CONFIGURED" || err.code === "TELEGRAM_BOT_INVALID" || err.status === 503)) {
          setSetupNeeded(true);
        }
        setErrorMsg((err && err.message) || "មិនអាចភ្ជាប់ជាមួយ Telegram Bot បានទេ!");
      } finally {
        setLoading(false);
      }
    };

    const handleUnlink = async () => {
      setErrorMsg("");
      setLoading(true);
      try {
        const res = await tgApi.unlinkTelegram();
        setConfirmUnlink(false);
        if (res.user && window.__teacherAuth && typeof window.__teacherAuth.updateUser === "function") {
          window.__teacherAuth.updateUser(res.user);
        }
        onUserUpdated(res.user);
        onShowToast("បានផ្តាច់ការភ្ជាប់ Telegram រួចរាល់!");
      } catch (err) {
        setErrorMsg((err && err.message) || "មិនអាចផ្តាច់ Telegram បានទេ!");
      } finally {
        setLoading(false);
      }
    };

    const handleSavePassword = async (ev) => {
      if (ev && ev.preventDefault) ev.preventDefault();
      setErrorMsg("");
      if (!newPassword || newPassword.length < 6) {
        setErrorMsg("ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៦ តួអក្សរ!");
        return;
      }
      setPwdSaving(true);
      try {
        const res = await tgApi.setPassword({
          identifier: newIdentifier.trim() || undefined,
          password: newPassword
        });
        setNewPassword("");
        setShowPwdForm(false);
        if (res.user && window.__teacherAuth && typeof window.__teacherAuth.updateUser === "function") {
          window.__teacherAuth.updateUser(res.user);
        }
        onUserUpdated(res.user);
        onShowToast("បានកំណត់ Username & ពាក្យសម្ងាត់បន្ថែមដោយជោគជ័យ! ✅");
      } catch (err) {
        setErrorMsg((err && err.message) || "មិនអាចកំណត់ពាក្យសម្ងាត់បានទេ!");
      } finally {
        setPwdSaving(false);
      }
    };

    const boxCls = isDark
      ? "mt-3 pt-3 border-t border-white/10 space-y-2.5"
      : "mt-2.5 pt-2.5 border-t border-emerald-200/80 space-y-2.5";

    const errBox = errorMsg
      ? h(
          "div",
          {
            className: isDark
              ? "p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 text-[11px] font-bold leading-relaxed"
              : "p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold leading-relaxed"
          },
          errorMsg
        )
      : null;

    const statusBox = statusMsg
      ? h(
          "div",
          {
            className: isDark
              ? "p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold text-center"
              : "p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold text-center"
          },
          statusMsg
        )
      : null;

    const setupBox = setupNeeded
      ? h(
          "div",
          {
            className: isDark
              ? "p-3 rounded-2xl bg-sky-500/10 border border-sky-400/30 text-sky-100 text-[11px] space-y-1.5 leading-relaxed"
              : "p-3 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-[11px] space-y-1.5 leading-relaxed"
          },
          h("p", { className: "font-extrabold" }, "វិធីបើកដំណើរការ Telegram Bot (ធ្វើតែម្តងប៉ុណ្ណោះ)៖"),
          h("p", null, "១. បើក Telegram ស្វែងរក @BotFather រួចផ្ញើ /newbot ដើម្បីបង្កើត Bot និងចម្លងយក Token។"),
          h("p", null, "២. ចូល Settings → Secrets នៅក្នុងកម្មវិធី រួចបន្ថែមឈ្មោះ TELEGRAM_BOT_TOKEN (និង TELEGRAM_BOT_USERNAME)។"),
          h(
            "button",
            {
              type: "button",
              onClick: startChallenge,
              disabled: loading,
              className:
                "mt-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
            },
            "សាកល្បងម្ដងទៀត"
          )
        )
      : null;

    const challengeBox = challenge
      ? h(
          "div",
          {
            className: isDark
              ? "p-3.5 rounded-2xl bg-sky-500/10 border border-sky-400/30 text-center space-y-2.5"
              : "p-3.5 rounded-2xl bg-white border border-sky-200 text-center space-y-2.5 shadow-xs"
          },
          h(
            "p",
            { className: isDark ? "text-xs font-bold text-sky-200" : "text-xs font-bold text-sky-900" },
            "បើក Telegram Bot @" + challenge.botUsername + " រួចចុច Start"
          ),
          qrDataUrl
            ? h(
                "div",
                { className: "inline-block bg-white p-2 rounded-xl border border-slate-200 shadow-xs" },
                h("img", {
                  src: qrDataUrl,
                  alt: "Telegram Bot QR Code",
                  className: "w-32 h-32 mx-auto rounded-lg"
                })
              )
            : null,
          h(
            "div",
            { className: "flex flex-col sm:flex-row gap-2 justify-center items-center" },
            h(
              "a",
              {
                href: challenge.deepLink,
                target: "_blank",
                rel: "noopener noreferrer",
                className:
                  "w-full sm:w-auto px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition"
              },
              TelegramIconSvg(h, "w-4 h-4"),
              h("span", null, "បើក Telegram ឥឡូវនេះ")
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => {
                  setChallenge(null);
                  setQrDataUrl(null);
                  setStatusMsg("");
                },
                className: isDark
                  ? "w-full sm:w-auto px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-gray-200 text-xs font-bold cursor-pointer"
                  : "w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              },
              "បោះបង់"
            )
          ),
          h(
            "p",
            { className: isDark ? "text-[10px] text-sky-300/90 animate-pulse" : "text-[10px] text-sky-700 animate-pulse" },
            "កំពុងរង់ចាំការចុច Start ពី Telegram របស់អ្នក..."
          )
        )
      : null;

    if (mode === "link" && authUser) {
      if (authUser.telegramId) {
        return h(
          "div",
          { className: boxCls },
          errBox,
          statusBox,
          h(
            "div",
            {
              className: isDark
                ? "p-3 rounded-2xl bg-sky-500/10 border border-sky-400/30 space-y-2"
                : "p-3 rounded-2xl bg-white border border-sky-200 space-y-2"
            },
            h(
              "div",
              { className: "flex items-center justify-between gap-2 flex-wrap" },
              h(
                "div",
                { className: "flex items-center gap-2 min-w-0" },
                h(
                  "span",
                  { className: "w-7 h-7 rounded-lg bg-sky-500 text-white flex items-center justify-center shrink-0" },
                  TelegramIconSvg(h, "w-4 h-4")
                ),
                h(
                  "div",
                  { className: "min-w-0" },
                  h(
                    "p",
                    { className: isDark ? "text-xs font-bold text-white truncate" : "text-xs font-bold text-slate-900 truncate" },
                    "បានភ្ជាប់ Telegram" + (authUser.telegramUsername ? " (@" + authUser.telegramUsername + ")" : "")
                  ),
                  h(
                    "p",
                    { className: isDark ? "text-[10px] text-sky-300 font-mono" : "text-[10px] text-sky-700 font-mono" },
                    "ID: " + authUser.telegramId
                  )
                )
              ),
              authUser.hasPassword
                ? !confirmUnlink
                  ? h(
                      "button",
                      {
                        type: "button",
                        onClick: () => setConfirmUnlink(true),
                        disabled: loading,
                        className: isDark
                          ? "px-2.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-[11px] font-bold cursor-pointer"
                          : "px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                      },
                      "ផ្តាច់ Telegram"
                    )
                  : h(
                      "div",
                      { className: "flex items-center gap-1.5" },
                      h(
                        "button",
                        {
                          type: "button",
                          onClick: handleUnlink,
                          disabled: loading,
                          className: "px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                        },
                        "បញ្ជាក់ការផ្តាច់"
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          onClick: () => setConfirmUnlink(false),
                          className: isDark
                            ? "px-2 py-1.5 rounded-lg bg-white/10 text-gray-200 text-[11px] font-bold cursor-pointer"
                            : "px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer"
                        },
                        "ទេ"
                      )
                    )
                : null
            ),
            !authUser.hasPassword
              ? h(
                  "div",
                  { className: "pt-1 space-y-2" },
                  h(
                    "div",
                    { className: "flex items-center justify-between gap-2 flex-wrap" },
                    h(
                      "span",
                      { className: isDark ? "text-[11px] text-amber-300" : "text-[11px] text-amber-800" },
                      "គណនីនេះបង្កើតតាម Telegram (មិនទាន់មានពាក្យសម្ងាត់)"
                    ),
                    h(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setNewIdentifier(authUser.identifier || "");
                          setShowPwdForm(!showPwdForm);
                        },
                        className: isDark
                          ? "px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 text-[11px] font-bold cursor-pointer"
                          : "px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold cursor-pointer"
                      },
                      showPwdForm ? "បិទផ្ទាំង" : "+ កំណត់ Username & ពាក្យសម្ងាត់"
                    )
                  ),
                  showPwdForm
                    ? h(
                        "form",
                        { onSubmit: handleSavePassword, className: "space-y-2 pt-1" },
                        h("input", {
                          type: "text",
                          value: newIdentifier,
                          onChange: (ev) => setNewIdentifier(ev.target.value),
                          placeholder: "Username ឬ Email (ស្រេចចិត្ត)",
                          className: isDark
                            ? "w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-gray-400"
                            : "w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                        }),
                        h("input", {
                          type: "password",
                          required: true,
                          value: newPassword,
                          onChange: (ev) => setNewPassword(ev.target.value),
                          placeholder: "ពាក្យសម្ងាត់ថ្មី (យ៉ាងតិច ៦ តួអក្សរ)",
                          className: isDark
                            ? "w-full px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-gray-400"
                            : "w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                        }),
                        h(
                          "button",
                          {
                            type: "submit",
                            disabled: pwdSaving,
                            className:
                              "w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          },
                          pwdSaving ? "កំពុងរក្សាទុក..." : "រក្សាទុក Username & ពាក្យសម្ងាត់"
                        )
                      )
                    : null
                )
              : null
          )
        );
      }

      return h(
        "div",
        { className: boxCls },
        errBox,
        statusBox,
        setupBox,
        challengeBox ||
          h(
            "button",
            {
              type: "button",
              onClick: startChallenge,
              disabled: loading,
              className:
                "w-full py-2.5 px-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
            },
            TelegramIconSvg(h, "w-4 h-4"),
            h("span", null, loading ? "កំពុងភ្ជាប់..." : "ភ្ជាប់គណនីនេះជាមួយ Telegram Bot")
          )
      );
    }

    return h(
      "div",
      { className: boxCls },
      h(
        "div",
        { className: "flex items-center gap-2 text-[11px] " + (isDark ? "text-gray-400" : "text-slate-500") },
        h("div", { className: "flex-1 h-px " + (isDark ? "bg-white/10" : "bg-emerald-200") }),
        h("span", null, "ឬ ចូល / បង្កើតគណនីរហ័សតាម Telegram"),
        h("div", { className: "flex-1 h-px " + (isDark ? "bg-white/10" : "bg-emerald-200") })
      ),
      errBox,
      statusBox,
      setupBox,
      challengeBox ||
        h(
          "button",
          {
            type: "button",
            onClick: startChallenge,
            disabled: loading,
            className:
              "w-full py-3 px-4 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-50"
          },
          TelegramIconSvg(h, "w-4 h-4"),
          h("span", null, loading ? "កំពុងរៀបចំតំណភ្ជាប់ Telegram..." : "ភ្ជាប់ ឬ បង្កើតគណនីតាម Telegram Bot")
        )
    );
  };
})();
