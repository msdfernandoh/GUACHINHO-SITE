import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {assinarWaba,confirmarContaPeloToken,sincronizarCoexistencia,trocarCodePorToken,validarAtivos} from "./client";
const app={id:"app",appId:"123456",appSecret:"fixture-secret",configId:"654321",graphVersion:"v26.0",verifyToken:"fixture-verify",origem:"https://admin.example"};
const fetchMock=vi.fn();beforeEach(()=>{fetchMock.mockReset();vi.stubGlobal("fetch",fetchMock);});afterEach(()=>vi.unstubAllGlobals());
const response=(j:object,status=200)=>new Response(JSON.stringify(j),{status,headers:{"Content-Type":"application/json"}});
describe("cliente oficial Meta",()=>{
 it("recupera a conta autorizada pelo token e pelo número da instância", async () => {
    const telefone = { id: "777777", display_phone_number: "+55 66 99955-4703" };
    fetchMock.mockResolvedValueOnce(response({data:{is_valid:true,app_id:app.appId,granular_scopes:[
        {scope:"whatsapp_business_management",target_ids:["555555","666666"]},
        {scope:"business_management",target_ids:["999999"]},
    ]}})).mockResolvedValueOnce(response({data:[telefone]})).mockResolvedValueOnce(response({data:[]}));
    await expect(confirmarContaPeloToken(app,"fixture-token","+5566999554703")).resolves.toEqual({waba:"555555",phone:telefone});
    expect(fetchMock).toHaveBeenCalledTimes(3);
 });
 it("recusa autorização emitida para outro app", async () => {
    fetchMock.mockResolvedValue(response({data:{is_valid:true,app_id:"999999"}}));
    await expect(confirmarContaPeloToken(app,"fixture-token","+5566999554703")).rejects.toThrow("app desta instância");
    expect(fetchMock).toHaveBeenCalledTimes(1);
 });
 it("recupera o identificador pelo número cadastrado na conta autorizada", async () => {
    const telefone = { id: "777777", display_phone_number: "+55 66 99955-4703" };
    fetchMock.mockResolvedValue(response({
        data: [telefone, { id: "888888", display_phone_number: "+55 66 99955-4704" }],
    }));
    await expect(validarAtivos(app, "555555", undefined, "fixture-token", "+5566999554703"))
        .resolves.toEqual(telefone);
 });
 it("recusa a recuperação quando há mais de um número correspondente", async () => {
    fetchMock.mockResolvedValue(response({
        data: ["777777", "888888"].map(id => ({ id, display_phone_number: "+5566999554703" })),
    }));
    await expect(validarAtivos(app, "555555", undefined, "fixture-token", "+5566999554703"))
        .rejects.toThrow("número único");
 });
 it("assina a WABA pelo endpoint subscribed_apps",async()=>{fetchMock.mockResolvedValue(response({success:true}));await assinarWaba(app,"555555","fixture-token");expect(fetchMock.mock.calls[0][0]).toBe("https://graph.facebook.com/v26.0/555555/subscribed_apps");expect(fetchMock.mock.calls[0][1].method).toBe("POST");});
 it("coexistência sincroniza estado e histórico na ordem, sem register",async()=>{fetchMock.mockImplementation(async()=>response({success:true}));await sincronizarCoexistencia(app,"777777","fixture-token");expect(fetchMock.mock.calls.map(c=>[c[0],JSON.parse(c[1].body).sync_type])).toEqual([["https://graph.facebook.com/v26.0/777777/smb_app_data","smb_app_state_sync"],["https://graph.facebook.com/v26.0/777777/smb_app_data","history"]]);expect(fetchMock.mock.calls.some(c=>c[0].includes("register"))).toBe(false);});
 it("não ecoa tokens ou mensagens do erro da Meta",async()=>{fetchMock.mockResolvedValue(response({error:{code:190,message:"fixture-secret fixture-token"}},401));await expect(assinarWaba(app,"555555","fixture-token")).rejects.toThrow("código 190");try{await assinarWaba(app,"555555","fixture-token");}catch(e){expect(String(e)).not.toContain("fixture-secret");expect(String(e)).not.toContain("fixture-token");}});
 it("troca code no corpo e mantém segredo fora da URL",async()=>{fetchMock.mockResolvedValue(response({access_token:"fixture-result"}));expect(await trocarCodePorToken("fixture-code",app)).toEqual({access_token:"fixture-result"});expect(fetchMock.mock.calls[0][0]).toBe("https://graph.facebook.com/v26.0/oauth/access_token");const req=fetchMock.mock.calls[0][1];expect(req.method).toBe("POST");expect(req.headers.Authorization).toBeUndefined();expect(Object.fromEntries(new URLSearchParams(req.body))).toEqual({client_id:app.appId,client_secret:app.appSecret,code:"fixture-code"});});
 it("recusa phone_number_id que não pertence à WABA autorizada",async()=>{fetchMock.mockImplementation(async()=>response({data:[{id:"outro",display_phone_number:"+5566999991234"}]}));await expect(validarAtivos(app,"555555","777777","fixture-token")).rejects.toThrow("não encontrado");});
});

it("envia o retorno da tentativa no corpo da troca", async () => {
    fetchMock.mockResolvedValue(response({ access_token: "fixture-result" }));
    const uri = "https://staticxx.facebook.com/x/connect/xd_arbiter/?version=46#cb=abc&frame=def";
    await trocarCodePorToken("fixture-code", app, uri);
    expect(fetchMock.mock.calls[0][0]).not.toContain("?");
    expect(new URLSearchParams(fetchMock.mock.calls[0][1].body).get("redirect_uri")).toBe(uri);
});
