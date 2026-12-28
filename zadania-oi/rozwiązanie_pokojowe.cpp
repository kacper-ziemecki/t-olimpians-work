// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Plansze dzielimy na bloki 2x2 (przy nieparzystym n ostatnie sa mniejsze), jest ich B = ceil(n/2)^2. W bloku jest najwyzej jeden krol.
// 2. Normalizacja: idac po blokach wierszami, kazdy krol przechodzi w jednym ruchu do lewego gornego rogu swojego bloku. Pole docelowe sasiaduje tylko z blokami juz przetworzonymi.
// 3. Gdy krole stoja w rogach, przejscie do sasiedniego (w boku) pustego bloku zajmuje 2 ruchy i jest zawsze legalne. Dostajemy zwykla "pietnastke" na siatce M x M: pozostale dziury to nazwane fantomy, a ruch fantomu nic nie kosztuje.
// 4. h = B - k = 0: dla nieparzystego n uklad jest sztywny (TAK tylko gdy a == b), dla parzystego krole nie opuszczaja blokow (TAK, gdy bloki sie zgadzaja).
// 5. Parzystosc pietnastki sie nie zgadza: przy h >= 2 krol wchodzi do dziury-fantomu (transpozycja). Przy h = 1 i parzystym n gadzet 9 ruchow w prawym dolnym rogu 4x4 zamienia dwa krole. Przy h = 1 i nieparzystym n odpowiedz to NIE (sprawdzone brutem).
// 6. Pietnastke ukladamy wierszami, potem dwa ostatnie wiersze kolumnami, a pary koncowe przez BFS w malym oknie. Mamy a -> A (norm.) -> B' -> B -> b (ruchy odwrocone), lacznie ~850 tys. ruchow dla n = 100.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef pair<int,int> pii;

const int BL = -1;
int n, k, M;
vector<array<int,3>> out; // (krol, wiersz, kolumna), 0-indeksowane
vector<vector<int>> g, lk;
vector<pii> tpos;
pii bpos;
const int DR[4] = {1, -1, 0, 0}, DC[4] = {0, 0, 1, -1};

void realL(vector<array<int,3>> &L, int c, pii fr, pii to){
    L.pb({c, fr.first + to.first, fr.second + to.second});
    L.pb({c, 2 * to.first, 2 * to.second});
}
// puste pole wchodzi na (r,c): token z (r,c) przechodzi na stare puste pole
void mb(int r, int c){
    int t = g[r][c];
    g[bpos.first][bpos.second] = t; g[r][c] = BL;
    if(t >= 0) tpos[t] = bpos;
    if(t >= 1 && t <= k) realL(out, t, {r, c}, bpos);
    bpos = {r, c};
}
bool inG(int r, int c){ return r >= 0 && r < M && c >= 0 && c < M; }

// BFS ze stemplami (bez alokacji); tgtMask: komorki docelowe pustego pola
int stampv = 0, vis[50][50], tmark[50][50], tstamp = 0;
pii prv[50][50];
pii qbuf[2500];
// BFS od s do pierwszej komorki z tmark == tstamp; zwraca ja lub (-1,-1)
pii bfs(pii s){
    stampv++;
    int qh = 0, qt = 0;
    qbuf[qt++] = s; vis[s.first][s.second] = stampv; prv[s.first][s.second] = s;
    while(qh < qt){
        pii u = qbuf[qh++];
        if(tmark[u.first][u.second] == tstamp) return u;
        for(int d = 0; d < 4; d++){
            int r = u.first + DR[d], c = u.second + DC[d];
            if(inG(r, c) && !lk[r][c] && vis[r][c] != stampv){ vis[r][c] = stampv; prv[r][c] = u; qbuf[qt++] = {r, c}; }
        }
    }
    return {-1, -1};
}
// puste pole idzie do komorki oznaczonej w tmark (biezacy tstamp)
void bfsBlank(){
    pii fin = bfs(bpos);
    vector<pii> path;
    for(pii v = fin; v != bpos; v = prv[v.first][v.second]) path.pb(v);
    for(int i = path.size() - 1; i >= 0; i--) mb(path[i].first, path[i].second);
}
void blankTo(pii t){ tstamp++; tmark[t.first][t.second] = tstamp; bfsBlank(); }
// przesuwa token t na pole target sciezka BFS, nie ruszajac zablokowanych pol
void moveTile(int t, pii target){
    pii p = tpos[t];
    if(p == target) return;
    tstamp++; tmark[target.first][target.second] = tstamp;
    bfs(p);
    vector<pii> path;
    for(pii v = target; v != p; v = prv[v.first][v.second]) path.pb(v);
    for(int i = path.size() - 1; i >= 0; i--){
        lk[p.first][p.second]++;
        blankTo(path[i]);
        lk[p.first][p.second]--;
        mb(p.first, p.second);
        p = path[i];
    }
}
// BFS po stanach (puste, t1, t2) w malym oknie; wszystkie trzy musza byc w oknie
void windowBFS(const vector<pii> &win, int t1, int t2, pii g1, pii g2){
    int W = win.size();
    auto id = [&](pii x){ for(int i = 0; i < W; i++) if(win[i] == x) return i; return -1; };
    auto enc = [&](int b, int x, int y){ return (b * W + x) * W + y; };
    int S = W * W * W;
    vector<int> prv(S, -1);
    int s = enc(id(bpos), id(tpos[t1]), id(tpos[t2])), G1 = id(g1), G2 = id(g2), goal = -1;
    deque<int> q = {s};
    prv[s] = s;
    while(!q.empty()){
        int u = q.front(); q.pop_front();
        int b = u / (W * W), x = u / W % W, y = u % W;
        if(x == G1 && y == G2){ goal = u; break; }
        for(int d = 0; d < 4; d++){
            int v = id({win[b].first + DR[d], win[b].second + DC[d]});
            if(v < 0) continue;
            int nx = x == v ? b : x, ny = y == v ? b : y, ns = enc(v, nx, ny);
            if(prv[ns] < 0){ prv[ns] = u; q.pb(ns); }
        }
    }
    vector<int> path;
    for(int v = goal; v != s; v = prv[v]) path.pb(v / (W * W));
    for(int i = path.size() - 1; i >= 0; i--) mb(win[path[i]].first, win[path[i]].second);
}
// konczy pare (t1 -> P1, t2 -> P2); staging = pole obok P1 dla t1, blankCell = pole obok P2
void finishPair(int t1, int t2, pii P1, pii P2, pii stage, pii blankCell, const vector<pii> &win){
    moveTile(t2, P1);
    pii p1 = tpos[t1];
    if(find(win.begin(), win.end(), p1) != win.end()){
        lk[p1.first][p1.second]++; lk[P1.first][P1.second]++;
        tstamp++;
        for(pii c : win) if(c != p1 && c != P1) tmark[c.first][c.second] = tstamp;
        bfsBlank();
        lk[p1.first][p1.second]--; lk[P1.first][P1.second]--;
        windowBFS(win, t1, t2, P1, P2);
    } else {
        lk[P1.first][P1.second]++;
        moveTile(t1, stage);
        lk[stage.first][stage.second]++;
        blankTo(blankCell);
        lk[stage.first][stage.second]--; lk[P1.first][P1.second]--;
        mb(P1.first, P1.second);
        mb(stage.first, stage.second);
    }
    lk[P1.first][P1.second]++; lk[P2.first][P2.second]++;
}

vector<vector<int>> normalize(vector<pii> &pos, vector<array<int,5>> &rec){
    vector<vector<int>> occ(M, vector<int>(M, 0));
    for(int c = 1; c <= k; c++) occ[pos[c].first / 2][pos[c].second / 2] = c;
    for(int I = 0; I < M; I++) for(int J = 0; J < M; J++){
        int c = occ[I][J];
        if(c && pos[c] != make_pair(2 * I, 2 * J))
            rec.pb({c, pos[c].first, pos[c].second, 2 * I, 2 * J});
    }
    return occ;
}

void solve(){
    cin >> n >> k;
    vector<pii> pA(k + 1), pB(k + 1);
    for(int t = 0; t < 2; t++) for(int i = 0; i < n; i++) for(int j = 0; j < n; j++){
        int x; cin >> x;
        if(x) (t ? pB : pA)[x] = {i, j};
    }
    M = (n + 1) / 2;
    int h = M * M - k;
    if(h == 0 && n % 2 == 1){ cout << (pA == pB ? "TAK\n0\n" : "NIE\n"); return; }
    vector<array<int,5>> rA, rB;
    auto occA = normalize(pA, rA), occB = normalize(pB, rB);
    for(auto &e : rA) out.pb({e[0], e[3], e[4]});
    vector<array<int,3>> tail;
    if(h == 0){
        if(occA != occB){ cout << "NIE\n"; return; }
    } else {
        // tokeny: krole 1..k, fantomy k+1..k+h-1, puste pole BL
        g = occA; lk.assign(M, vector<int>(M, 0)); tpos.assign(k + h, {0, 0});
        vector<pii> holesA, holesB;
        for(int I = 0; I < M; I++) for(int J = 0; J < M; J++){
            if(!occA[I][J]) holesA.pb({I, J});
            if(!occB[I][J]) holesB.pb({I, J});
        }
        pii X = holesA[0]; // dziura sasiadujaca z krolem
        for(pii hc : holesA){
            bool f = 0;
            for(int d = 0; d < 4; d++){
                int r = hc.first + DR[d], c = hc.second + DC[d];
                if(inG(r, c) && occA[r][c]) f = 1;
            }
            if(f){ X = hc; break; }
        }
        pii sA = holesA[0];
        if(h >= 2) for(pii hc : holesA) if(hc != X){ sA = hc; break; }
        int lab = k + 1;
        for(pii hc : holesA) g[hc.first][hc.second] = hc == sA ? BL : lab++;
        for(int I = 0; I < M; I++) for(int J = 0; J < M; J++) if(g[I][J] >= 0) tpos[g[I][J]] = {I, J};
        bpos = sA;
        // cel: uklad B z pustym polem przesunietym do (M-1, M-1)
        auto gB = occB;
        lab = k + 1;
        for(int i = 0; i < (int)holesB.size(); i++) gB[holesB[i].first][holesB[i].second] = i == 0 ? BL : lab++;
        vector<array<int,3>> bm;
        pii cb = holesB[0];
        while(cb != make_pair(M - 1, M - 1)){
            pii nb = cb.first < M - 1 ? make_pair(cb.first + 1, cb.second) : make_pair(cb.first, cb.second + 1);
            int t = gB[nb.first][nb.second];
            gB[cb.first][cb.second] = t; gB[nb.first][nb.second] = BL;
            if(t >= 1 && t <= k) realL(bm, t, nb, cb);
            cb = nb;
        }
        // odwrocone ruchy B -> B' (kazdy ruch bloku to 2 kroki; odwracamy pary)
        for(int i = (int)bm.size() - 2; i >= 0; i -= 2){
            int c = bm[i][0];
            pii to = {bm[i + 1][1] / 2, bm[i + 1][2] / 2}, mid = {bm[i][1], bm[i][2]};
            pii fr = {mid.first - to.first, mid.second - to.second};
            realL(tail, c, to, fr);
        }
        vector<pii> tgt(k + h);
        for(int I = 0; I < M; I++) for(int J = 0; J < M; J++) if(gB[I][J] >= 0) tgt[gB[I][J]] = {I, J};
        auto parityOK = [&](){
            vector<int> perm(M * M), seen(M * M, 0);
            for(int I = 0; I < M; I++) for(int J = 0; J < M; J++){
                pii tg = g[I][J] == BL ? make_pair(M - 1, M - 1) : tgt[g[I][J]];
                perm[I * M + J] = tg.first * M + tg.second;
            }
            int p = 0;
            for(int i = 0; i < M * M; i++) if(!seen[i]){
                int L = 0;
                for(int j = i; !seen[j]; j = perm[j]){ seen[j] = 1; L++; }
                p ^= (L - 1) & 1;
            }
            int d = (M - 1 - bpos.first) + (M - 1 - bpos.second);
            return p == (d & 1);
        };
        if(!parityOK()){
            if(h >= 2){
                // krol wchodzi do fantomu X: transpozycja bez ruchu pustego pola
                for(int d = 0; d < 4; d++){
                    int r = X.first + DR[d], c = X.second + DC[d];
                    if(inG(r, c) && g[r][c] >= 1 && g[r][c] <= k){
                        int K = g[r][c], ph = g[X.first][X.second];
                        realL(out, K, {r, c}, X);
                        g[X.first][X.second] = K; g[r][c] = ph;
                        tpos[K] = X; tpos[ph] = {r, c};
                        break;
                    }
                }
            } else if(n % 2 == 0){
                // gadzet w prawym dolnym rogu 4x4: zamiana dwoch kroli
                blankTo({M - 1, M - 1});
                static const int GT[9] = {1, 1, 1, 2, 2, 1, 1, 1, 2};
                static const int GX[9] = {1, 2, 3, 2, 1, 3, 3, 2, 0}, GY[9] = {2, 2, 3, 1, 2, 2, 1, 0, 2};
                int L3[3] = {g[M - 2][M - 2], g[M - 2][M - 1], g[M - 1][M - 2]};
                for(int i = 0; i < 9; i++) out.pb({L3[GT[i]], n - 4 + GX[i], n - 4 + GY[i]});
                swap(g[M - 2][M - 1], g[M - 1][M - 2]);
                tpos[g[M - 2][M - 1]] = {M - 2, M - 1}; tpos[g[M - 1][M - 2]] = {M - 1, M - 2};
            } else { cout << "NIE\n"; return; }
        }
        // ukladanie pietnastki
        vector<vector<int>> inv(M, vector<int>(M, BL));
        for(int t = 1; t < k + h; t++) inv[tgt[t].first][tgt[t].second] = t;
        for(int r = 0; r + 2 < M; r++){
            for(int c = 0; c + 2 < M; c++){ moveTile(inv[r][c], {r, c}); lk[r][c]++; }
            vector<pii> win;
            for(int i = 0; i < 3; i++) for(int j = 0; j < 3; j++) if(i || j) win.pb({r + i, M - 3 + j});
            finishPair(inv[r][M - 2], inv[r][M - 1], {r, M - 2}, {r, M - 1}, {r + 1, M - 2}, {r, M - 1}, win);
        }
        for(int c = 0; c + 2 < M; c++){
            vector<pii> win;
            for(int i = 0; i < 2; i++) for(int j = 0; j < 3; j++) win.pb({M - 2 + i, c + j});
            finishPair(inv[M - 2][c], inv[M - 1][c], {M - 2, c}, {M - 1, c}, {M - 2, c + 1}, {M - 1, c}, win);
        }
        pii cyc[4] = {{M - 2, M - 2}, {M - 2, M - 1}, {M - 1, M - 1}, {M - 1, M - 2}};
        blankTo(cyc[0]);
        auto solved = [&](){
            for(auto &x : cyc){ int t = g[x.first][x.second]; if(t != BL && tgt[t] != x) return false; }
            return true;
        };
        for(int i = 0, s = 0; s < 13 && !solved(); s++){ i = (i + 1) % 4; mb(cyc[i].first, cyc[i].second); }
    }
    for(auto &x : tail) out.pb(x);
    for(int i = (int)rB.size() - 1; i >= 0; i--) out.pb({rB[i][0], rB[i][1], rB[i][2]});
    string s = "TAK\n" + to_string(out.size()) + "\n";
    for(auto &e : out){ s += to_string(e[0]); s += ' '; s += to_string(e[1] + 1); s += ' '; s += to_string(e[2] + 1); s += '\n'; }
    cout << s;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
