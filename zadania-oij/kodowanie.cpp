// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kodowanie (kod) - Letni obóz treningowy OIJ 2020, dzień 4

    Obserwacje:
    1. Niejednoznaczny zapis X to dwa różne rozkłady X na kody. Najkrótszy zaczyna się od dwóch różnych
       kodów (wspólny początek można by odciąć). Idąc po X, jeden rozkład "wyprzedza" drugi o napis d,
       który jest sufiksem pewnego kodu (algorytm Sardinasa-Pattersona).
    2. Stan = wiszący sufiks d (para: kod, przesunięcie; <= 1000 stanów), koszt = długość dłuższego
       rozkładu. Start: kod c_i jest właściwym prefiksem c_j -> d = reszta c_j, koszt |c_j|.
       Ruch: doklejamy kod c do rozkładu, który jest z tyłu:
       - c == d -> rozkłady się zrównały: X ma długość = bieżący koszt,
       - c właściwym prefiksem d -> d skraca się, koszt bez zmian,
       - d właściwym prefiksem c -> rozkłady zamieniają się rolami, d = reszta c, koszt += |c| - |d|.
       Identyczne kody dwóch liter -> od razu X = ten kod.
    3. Dijkstra po stanach daje najkrótsze X. Zapamiętujemy poprzedników i odtwarzamy oba słowa:
       każdy kolejny kod trafia do rozkładu, który jest krótszy.
    Złożoność: O(S * N * S * log), S <= 1000 - suma długości kodów.
*/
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

int n;
vector<char> let;
vector<string> code;
vector<int> base; // id stanu (w, off) = base[w] + off

// czy a[ao..] zaczyna się od b[bo..] (len znaków)
bool eqPart(const string &a, int ao, const string &b, int bo, int len){
    return a.compare(ao, len, b, bo, len) == 0;
}

void solve(){
    cin >> n;
    let.resize(n); code.resize(n); base.resize(n + 1);
    for(int i = 0; i < n; i++) cin >> let[i] >> code[i];
    base[0] = 0;
    for(int i = 0; i < n; i++) base[i + 1] = base[i] + code[i].size();
    int S = base[n];
    vector<int> sw(S), so(S); // stan -> (kod, przesunięcie)
    for(int w = 0; w < n; w++) for(int o = 0; o < (int)code[w].size(); o++){ sw[base[w] + o] = w; so[base[w] + o] = o; }

    const long long INF = LLONG_MAX;
    vector<long long> dist(S, INF);
    vector<int> parState(S, -1), parCode(S, -1), startA(S, -1), startB(S, -1);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<pair<long long, int>>> pq;

    long long bestR = INF;
    int bestState = -1, bestCode = -1, dupA = -1, dupB = -1;
    for(int i = 0; i < n; i++) for(int j = 0; j < n; j++){
        if(i == j || code[i].size() > code[j].size()) continue;
        if(!eqPart(code[j], 0, code[i], 0, code[i].size())) continue;
        if(code[i].size() == code[j].size()){ // identyczne kody
            if((long long)code[i].size() < bestR){ bestR = code[i].size(); dupA = i; dupB = j; bestState = -1; }
            continue;
        }
        int s = base[j] + code[i].size();
        if((long long)code[j].size() < dist[s]){
            dist[s] = code[j].size(); parState[s] = -1; startA[s] = i; startB[s] = j;
            pq.push({dist[s], s});
        }
    }
    while(!pq.empty()){
        auto [d, s] = pq.top(); pq.pop();
        if(d != dist[s] || d >= bestR) continue;
        int w = sw[s], o = so[s], ld = code[w].size() - o; // wiszący sufiks code[w][o..], długość ld
        for(int c = 0; c < n; c++){
            int lc = code[c].size();
            int common = min(lc, ld);
            if(!eqPart(code[w], o, code[c], 0, common)) continue;
            int ns; long long nd;
            if(lc == ld){ // rozkłady się zrównały
                if(d < bestR){ bestR = d; bestState = s; bestCode = c; dupA = -1; }
                continue;
            }
            if(lc < ld){ ns = s + lc; nd = d; }                 // d skraca się
            else{ ns = base[c] + ld; nd = d + lc - ld; }        // zamiana ról
            if(nd < dist[ns]){ dist[ns] = nd; parState[ns] = s; parCode[ns] = c; pq.push({nd, ns}); }
        }
    }
    if(bestR == INF){ cout << "NIE" << endl; return; }

    vector<int> A, B;
    if(dupA != -1){ A = {dupA}; B = {dupB}; }
    else{
        vector<int> seq = {bestCode}; // kolejne doklejane kody (od końca)
        int s = bestState;
        while(parState[s] != -1){ seq.pb(parCode[s]); s = parState[s]; }
        reverse(seq.begin(), seq.end());
        A = {startA[s]}; B = {startB[s]};
        long long la = code[A[0]].size(), lb = code[B[0]].size();
        for(int c : seq){ // kod trafia do krótszego rozkładu
            if(la < lb){ A.pb(c); la += code[c].size(); }
            else{ B.pb(c); lb += code[c].size(); }
        }
    }
    string X, wa, wb;
    for(int c : A){ X += code[c]; wa += let[c]; }
    for(int c : B) wb += let[c];
    cout << bestR << endl << X << endl << wa << endl << wb << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
