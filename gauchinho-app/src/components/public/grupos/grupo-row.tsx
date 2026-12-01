"use client";

import { Settings2 } from "lucide-react";
import type { GrupoConsorcio, GrupoCota, GrupoModalidadeLance } from "@/lib/types";
import { grupoUsaSeguroNaParcela } from "@/lib/grupos/calculos";
import {
  labelModalidadeParcelaLinha,
  listarPercentuaisParcelaReduzida,
  type ConfigLinhaSimulacaoGrupo,
} from "@/lib/grupos/simulacao-linha";
import { calcularPrazoAssembleiasGrupo, formatDataBr } from "@/lib/grupos/prazos";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/form-primitives";
import { GrupoRowAdjustments } from "@/components/public/grupos/grupo-row-adjustments";
import { GRUPO_TABLE_COLSPAN } from "@/components/public/grupos/grupos-primitives";
import {
  CellDash,
  CompactNumberInput,
  CompactSelect,
  MoneyPair,
  MoneyValue,
  Td,
} from "@/components/public/grupos/grupos-primitives";
import {
  createGrupoLinhaHandlers,
  useGrupoLinhaCalculo,
} from "@/components/public/grupos/use-grupo-linha";
import { GrupoEmbutidoSelect, GrupoRecursoProprioCell } from "@/components/public/grupos/grupo-lance-cells";
import { grupoEmFormacao } from "@/lib/grupos/em-formacao";
import { descricaoReajusteAnual, reajusteAnualProximo } from "@/lib/grupos/reajuste-anual";

export type GrupoRowProps = {
  grupo: GrupoConsorcio;
  cotas: GrupoCota[];
  modalidades: GrupoModalidadeLance[];
  config: ConfigLinhaSimulacaoGrupo;
  onChange: (next: ConfigLinhaSimulacaoGrupo) => void;
  expanded: boolean;
  onToggleExpand: () => void;
};

export function GrupoRow({
  grupo,
  cotas,
  modalidades,
  config,
  onChange,
  expanded,
  onToggleExpand,
}: GrupoRowProps) {
  const { resultado, mods, modAtiva } = useGrupoLinhaCalculo({
    grupo,
    cotas,
    modalidades,
    config,
  });
  const temSeguro = grupoUsaSeguroNaParcela(grupo);
  const temReduzida = grupo.tem_parcela_reduzida;
  const percentuaisReduzidos = listarPercentuaisParcelaReduzida(grupo, cotas);
  const permitePersonalizada = !!grupo.permite_parcela_reduzida_personalizada;
  const tipoTranscorridoAtivo = config.tipoTranscorrido || "PRORROGADA";
  const temTranscorrido = cotas.some(
    (c) => c.tipo_transcorrido === "PRORROGADA" || c.tipo_transcorrido === "DILUIDA",
  );
  const cotasExibidas = temTranscorrido
    ? cotas.filter(
        (c) =>
          !c.tipo_transcorrido ||
          
          c.tipo_transcorrido === tipoTranscorridoAtivo,
      )
    : cotas;
  const pctMinRecurso = modAtiva ? Number(modAtiva.percentual_recurso_proprio_minimo) : 0;
  const handlers = createGrupoLinhaHandlers(config, onChange, mods, pctMinRecurso);
  const ativo = resultado.ativo;
  const exibeLance = mods.length > 0;
  const modSelecionadaId = config.modalidadeLanceId;
  const emFormacao = grupoEmFormacao(grupo.data_primeira_assembleia);

  const modalidadeLabel =
    ativo && modAtiva
      ? modAtiva.nome
      : ativo && exibeLance && !modSelecionadaId
        ? "Sem estratégia"
        : null;

  return (
    <>
      <tr
        data-grupo-selected={ativo}
        className={cn(
          "border-b border-zinc-800/80 transition hover:bg-zinc-800/20",
          ativo && "bg-amber-500/[0.04]",
          expanded && "border-b-0",
        )}
      >
        <Td className="min-w-[72px]">
          <div className="font-semibold text-amber-400">{grupo.codigo_grupo}</div>
          <TagReajusteProximo grupo={grupo} />
          {descricaoReajusteAnual(grupo) ? <span className="mt-1 block max-w-[130px] whitespace-normal text-[9px] leading-tight text-zinc-400">{descricaoReajusteAnual(grupo)}</span> : null}
          {emFormacao ? <span className="grupo-em-formacao mt-1 block w-fit rounded bg-[var(--tenant-secondary,#0c2340)] px-1.5 py-px text-[9px] font-semibold text-white">Em Formação</span> : null}
          {grupo.vagas_disponiveis != null ? (
            <span
              style={grupo.vagas_disponiveis > 0 ? { color: "#ffffff", backgroundColor: "#0c2340" } : undefined}
              className={cn(
                "mt-1 inline-block rounded px-1.5 py-px text-[9px] font-semibold",
                grupo.vagas_disponiveis > 0
                  ? "grupo-tag-vagas border border-[#1e3a5f] bg-[#0c2340] !text-white text-white"
                  : "border border-red-500/30 bg-red-500/15 text-red-300",
              )}
            >
              {grupo.vagas_disponiveis > 0 ? `${grupo.vagas_disponiveis} vagas` : "0 vagas"}
            </span>
          ) : null}
          {grupo.aguardando_novas_vagas ? (
            <span className="mt-1 inline-block rounded bg-sky-500/15 px-1.5 py-px text-[9px] font-medium text-sky-200">
              Aguardando novas vagas
            </span>
          ) : null}
          {ativo ? (
            <span className="mt-0.5 inline-block rounded bg-amber-500/15 px-1.5 py-px text-[9px] font-medium uppercase text-amber-200">
              Ativo
            </span>
          ) : null}
        </Td>

        <Td className="min-w-[120px]">
          <CompactSelect
            className="min-w-[108px]"
            value={config.cotaId ?? ""}
            onChange={(e) => handlers.onCotaChange(e.target.value)}
          >
            <option value="">Cota…</option>
            {cotasExibidas.map((c) => (
              <option key={c.id} value={c.id}>
                {Number(c.valor_credito).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                  maximumFractionDigits: 0,
                })}
              </option>
            ))}
          </CompactSelect>
          {temTranscorrido && (
            <button
              type="button"
              onClick={() => {
                const nextMod = tipoTranscorridoAtivo === "PRORROGADA" ? "DILUIDA" : "PRORROGADA";
                const curCota = cotas.find((c) => c.id === config.cotaId);
                let nextCotaId = config.cotaId;
                if (curCota) {
                  const matching = cotas.find(
                    (c) =>
                      c.id !== curCota.id &&
                      Number(c.valor_credito) === Number(curCota.valor_credito) &&
                      c.tipo_transcorrido === nextMod,
                  );
                  if (matching) nextCotaId = matching.id;
                }
                onChange({
                  ...config,
                  tipoTranscorrido: nextMod,
                  cotaId: nextCotaId,
                });
              }}
              title="Clique para alternar entre Prorrogada e Diluída"
              className="mt-1 flex items-center justify-center gap-1 rounded bg-zinc-800/90 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300 transition hover:bg-zinc-700 w-full"
            >
              <span>{tipoTranscorridoAtivo === "PRORROGADA" ? "Prorrogada" : "Diluída"}</span>
              <span className="text-zinc-400">⇄</span>
            </button>
          )}
        </Td>

        <Td>
          <CompactNumberInput
            min={0}
            step={1}
            value={config.quantidadeCotas || ""}
            onChange={(e) => handlers.onQtyChange(e.target.value)}
          />
        </Td>

        <Td>
          {ativo ? (
            <MoneyValue value={resultado.somaCotas} compact className="text-amber-300" />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td title="Base dos lances percentuais">
          {ativo ? (
            <MoneyValue value={resultado.saldoDevedorInicial} compact className="text-zinc-200" />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td className="min-w-[100px] !whitespace-normal">
          {ativo ? (
            <div className="flex flex-col leading-tight">
              {temReduzida && percentuaisReduzidos.length > 0 ? (
                <CompactSelect
                  className="h-6 text-[10px] py-0 px-1 mb-1 font-semibold bg-zinc-800/90 border-zinc-700 text-amber-300 max-w-[108px]"
                  value={
                    config.modalidadeParcela === "reduzida"
                      ? `reduzida-${config.percentualParcelaReduzida ?? percentuaisReduzidos[0] ?? 60}`
                      : config.modalidadeParcela
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith("reduzida-")) {
                      const pct = Number(val.replace("reduzida-", ""));
                      handlers.patch({ modalidadeParcela: "reduzida", percentualParcelaReduzida: pct });
                    } else if (val === "personalizada") {
                      handlers.patch({ modalidadeParcela: "personalizada" });
                    } else {
                      handlers.patch({ modalidadeParcela: "integral" });
                    }
                  }}
                >
                  <option value="integral">Integral</option>
                  {percentuaisReduzidos.map((pct) => (
                    <option key={pct} value={`reduzida-${pct}`}>
                      Red. {pct}%
                    </option>
                  ))}
                  {permitePersonalizada ? (
                    <option value="personalizada">Personalizada</option>
                  ) : null}
                </CompactSelect>
              ) : (
                <span className="block text-[10px] text-zinc-500">
                  {ativo ? labelModalidadeParcelaLinha(config, grupo) : ""}
                </span>
              )}
              <MoneyValue value={resultado.primeiraParcela} compact className="mt-0.5" />
            </div>
          ) : (
            <CellDash />
          )}
        </Td>

        <Td className="!whitespace-normal min-w-[96px]">
          {ativo && exibeLance ? (
            <div className="flex flex-col gap-1">
              <GrupoEmbutidoSelect config={config} mods={mods} handlers={handlers} />
              {config.usaLanceEmbutido && resultado.lanceEmbutido > 0 ? (
                <MoneyPair
                  pct={resultado.percentualLanceEmbutido}
                  value={resultado.lanceEmbutido}
                  valueClassName="text-zinc-200"
                />
              ) : (
                <span className="text-[10px] text-zinc-500">Sem embutido</span>
              )}
            </div>
          ) : ativo ? (
            <CellDash />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td className="!whitespace-normal">
          {ativo ? (
            <GrupoRecursoProprioCell
              config={config}
              resultado={resultado}
              handlers={handlers}
              pctMinRecurso={pctMinRecurso}
            />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td>
          {ativo && resultado.lanceTotal > 0 ? (
            <MoneyValue value={resultado.lanceTotal} compact className="text-amber-300" />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td>
          {ativo && temSeguro ? (
            <div className="leading-tight">
              <div className="flex gap-0.5">
                <button
                  type="button"
                  title="Com seguro na 1ª parcela"
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[9px] font-medium",
                    config.usaSeguro
                      ? "bg-amber-500/90 text-zinc-950"
                      : "border border-zinc-700 text-zinc-500",
                  )}
                  onClick={() => handlers.patch({ usaSeguro: true })}
                >
                  C
                </button>
                <button
                  type="button"
                  title="Sem seguro na 1ª parcela (pós-contemplação mantém seguro sobre o saldo restante)"
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[9px] font-medium",
                    !config.usaSeguro
                      ? "bg-zinc-600 text-zinc-100"
                      : "border border-zinc-700 text-zinc-500",
                  )}
                  onClick={() => handlers.patch({ usaSeguro: false })}
                >
                  S
                </button>
              </div>
              {resultado.seguroMensal > 0 ? (
                <MoneyValue value={resultado.seguroMensal} compact className="text-zinc-400" />
              ) : (
                <span className="text-[10px] text-zinc-600">—</span>
              )}
              {resultado.seguroMensal > 0 &&
              resultado.saldoDevedorFinal > 0 &&
              resultado.seguroMensal / resultado.saldoDevedorFinal >= 0.005 ? (
                <p className="mt-0.5 text-[9px] leading-tight text-red-400" title="Cadastro do grupo">
                  Seguro alto — confira o fator (planilha: 0,0004)
                </p>
              ) : null}
            </div>
          ) : ativo ? (
            <span className="text-[10px] text-zinc-600">—</span>
          ) : (
            <CellDash />
          )}
        </Td>

        <Td>
          {ativo ? (
            <MoneyValue value={resultado.creditoLiquido} compact className="font-bold text-amber-400" />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td title="Saldo devedor − lance total">
          {ativo ? (
            <MoneyValue value={resultado.saldoPosLance} compact className="text-zinc-300" />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td>
          {ativo ? (
            <MoneyValue
              value={resultado.parcelaPosContemplacao}
              compact
              className="font-medium text-amber-300"
            />
          ) : (
            <CellDash />
          )}
        </Td>

        <Td>
          <span
            className="font-mono text-[11px] text-zinc-400"
            title={"Total / restantes / assembleias realizadas"}
          >
            {formatarPrazoAssembleias(grupo)}
          </span>
        </Td>

        <Td className="sticky right-0 bg-zinc-900/95">
          <Button
            type="button"
            size="sm"
            variant="outlineGold"
            className={cn(
              "h-8 gap-1 border-zinc-600 bg-zinc-900 px-2 text-[11px] text-zinc-100 hover:border-amber-500/40 hover:bg-zinc-800",
              expanded && "border-amber-500/50 text-amber-200",
            )}
            onClick={onToggleExpand}
            title={modalidadeLabel ?? "Ajustes de lance"}
          >
            <Settings2 className="h-3.5 w-3.5" />
            Ajustar
          </Button>
        </Td>
      </tr>

      {expanded ? (
        <tr data-grupo-details className="border-b border-zinc-800/80 bg-zinc-950/80">
          <td colSpan={GRUPO_TABLE_COLSPAN} className="px-3 py-3">
            <GrupoRowAdjustments
              grupo={grupo}
              cotas={cotas}
              modalidades={modalidades}
              config={config}
              onChange={onChange}
            />
          </td>
        </tr>
      ) : null}
    </>
  );
}

export function GrupoPrazoCell({ grupo }: { grupo: GrupoConsorcio }) {
  return (
    <span
      className="whitespace-nowrap font-mono text-xs text-zinc-300"
      title={"Total / restantes / assembleias realizadas"}
    >
      {formatarPrazoAssembleias(grupo)}
    </span>
  );
}

function formatarPrazoAssembleias(grupo: GrupoConsorcio) {
  const prazo = calcularPrazoAssembleiasGrupo(grupo);
  return `${prazo.prazoTotal || "—"} / ${prazo.prazoRestanteAtual} / ${prazo.parcelasRealizadasAtuais}`;
}

function TagReajusteProximo({ grupo }: { grupo: GrupoConsorcio }) {
  const reajuste = reajusteAnualProximo(grupo);
  if (!reajuste) return null;
  return (
    <span className="mt-1 block w-fit rounded bg-amber-100 px-1.5 py-px text-[9px] font-semibold text-amber-900"
      title={`Reajuste anual previsto para ${formatDataBr(reajuste.data)}`}>
      {reajuste.dias === 0 ? "Reajuste previsto hoje" : `Reajuste próximo · ${reajuste.dias} d`}
    </span>
  );
}
