// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wioska Logiki (log) - XVII OIJ, I etap

    Obserwacje:
    1. Stan świata to pora (dzień/noc) i rasa każdego rozmówcy. Wypowiedź jest zgodna ze stanem,
       gdy (czy wypowiedź jest prawdziwa) == (czy mówca mówi teraz prawdę). Prawdę mówią:
       krasnolud zawsze, elf tylko w dzień, ork nigdy.
    2. Rasa osoby jest "do odgadnięcia" <=> we wszystkich stanach zgodnymi z wypowiedziami ma tę samą
       rasę. Osoba, która w ogóle nie występuje w wypowiedziach, może mieć dowolną rasę.
    3. Stanów jest 2 * 3^15 ~ 2.9 * 10^7, ale przeszukujemy je rekurencyjnie (backtracking) tylko po
       osobach z wypowiedzi: każdą wypowiedź sprawdzamy, gdy obie jej osoby mają już rasę, i od razu
       odcinamy sprzeczne gałęzie.
    4. Rekurencja zwraca maskę bitów (osoba * 3 + rasa) występujących w jakimkolwiek spójnym dokończeniu
       (bit 63 = "istnieje dokończenie"), więc nie trzeba nic aktualizować osobno w każdym liściu.
    Złożoność: pesymistycznie O(2 * 3^15), w praktyce dużo mniej dzięki odcięciom.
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

typedef unsigned long long ull;

const string RASA[3] = {"krasnoludem", "orkiem", "elfem"}; // 0 - krasnolud, 1 - ork, 2 - elf

vector<array<int,3>> wyp;     // wypowiedzi: (mówca, o kim, rasa X)
vector<int> kol;              // kolejność osób w rekurencji (tylko te z wypowiedzi)
vector<vector<int>> sprawdz;  // sprawdz[i] = wypowiedzi, które sprawdzamy po ustaleniu kol[i]
int rasa[15];
bool dzien;

bool mowiPrawde(int r){ return r == 0 || (r == 2 && dzien); }

ull dfs(int i){
    if(i == (int)kol.size()) return 1ULL << 63; // spójne przypisanie istnieje
    ull res = 0;
    int p = kol[i];
    for(int r = 0; r < 3; r++){
        rasa[p] = r;
        bool ok = true;
        for(int w : sprawdz[i]){
            auto [a, b, x] = wyp[w];
            if((rasa[b] == x) != mowiPrawde(rasa[a])){ ok = false; break; } // obs. 1
        }
        if(!ok) continue; // odcięcie (obs. 3)
        ull pod = dfs(i + 1);
        if(pod) res |= pod | (1ULL << (p * 3 + r));
    }
    return res;
}

int jakaRasa(string w){
    while(!w.empty() && (w.back() == '.' || w.back() == '\r')) w.pop_back();
    for(int r = 0; r < 3; r++) if(RASA[r] == w) return r;
    return 0;
}

void solve(){
    int n, k;
    cin >> n >> k;
    vector<string> imie(n);
    map<string,int> id;
    for(int i = 0; i < n; i++){ cin >> imie[i]; id[imie[i]] = i; }

    string linia;
    while((int)wyp.size() < k && getline(cin, linia)){
        stringstream ss(linia);
        vector<string> tok;
        string w;
        while(ss >> w) tok.pb(w);
        if(tok.empty()) continue;
        string a = tok[0];
        if(a.back() == ':') a.pop_back();
        if(tok.size() == 3) wyp.pb({id[a], id[a], jakaRasa(tok[2])});    // "A: Jestem X."
        else wyp.pb({id[a], id[tok[1]], jakaRasa(tok[3])});               // "A: B jest X."
    }

    // kolejność osób: według pierwszego wystąpienia w wypowiedziach
    vector<int> poz(n, -1);
    for(auto &[a, b, x] : wyp) for(int o : {a, b}) if(poz[o] == -1){ poz[o] = kol.size(); kol.pb(o); }
    sprawdz.assign(kol.size(), {});
    for(int w = 0; w < (int)wyp.size(); w++) sprawdz[max(poz[wyp[w][0]], poz[wyp[w][1]])].pb(w);

    ull maska = 0;
    for(int d = 0; d < 2; d++){ dzien = d; maska |= dfs(0); }

    bool znane = false;
    for(int p = 0; p < n; p++){
        if(poz[p] == -1) continue; // nie występuje w wypowiedziach - nic o nim nie wiadomo (obs. 2)
        int mozliwe = (maska >> (p * 3)) & 7;
        if(__builtin_popcount(mozliwe) == 1){
            cout << imie[p] << " jest " << RASA[__builtin_ctz(mozliwe)] << "." << endl;
            znane = true;
        }
    }
    if(!znane) cout << "Nic nie wiadomo!" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
