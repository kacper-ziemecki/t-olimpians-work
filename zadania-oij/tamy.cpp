// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tamy (tam) - V OIG, etap III

    Obserwacje:
    1. Basen (ciąg sektorów o wspólnym poziomie) podnosi się, aż jego poziom zrówna się
       z niższą z jego tam; wtedy łączy się z sąsiadem o tym samym poziomie albo przelewa
       nadmiar do niższego sąsiada (przy równych tamach po połowie w obie strony).
       Woda przelana do pełnego basenu płynie dalej - aż do pierwszego basenu, który rośnie.
    2. Tamy parami różne: niech P = najwyższa tama. Idąc od tamy 0 po kolejnych rekordach
       (tamach wyższych od wszystkich wcześniejszych) do P, dzielimy sektory na misy
       R_0, R_1, ... (R_i wypełnia się do wysokości swojej lewej tamy i przelewa w lewo).
       Woda wypłynie przez tamę 0 w chwili min_j C(R_0..R_j) / K(R_0..R_j), gdzie
       C to pojemność (szerokość * poziom), K to suma opadów. Symetrycznie z prawej.
       Woda wylewa się dopiero po przekroczeniu tamy (T * K > C), więc wynik to
       najmniejsza liczba całkowita większa od T: floor(T) + 1 - liczymy dokładnie.
    3. Gdy są równe tamy, symulujemy zdarzenia: rosnące baseny mają czas wypełnienia
       (drzewo przedziałowe po minimum), pełne baseny wskazują, dokąd przelewają wodę
       (skoki z kompresją ścieżek, jak w find-union), a dopływy trzymamy jako liczby
       całkowite w połówkach (podział na pół zdarza się co najwyżej raz na drodze wody).
    Złożoność: O(n log n).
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

typedef long double ld;
const ld INF = 1e30L;
int n, SZ;
vector<long long> w, k, rin2;  // rin2 - dopływ do basenu razy 2
vector<int> par, Lb, Rb, jmp, tr;
vector<char> st;               // 0 - rośnie, 1 - pełny (w jedną stronę), 2 - pełny (w obie)
vector<ld> lev, t0, klucz;     // poziom w chwili t0, czas wypełnienia

int fnd(int x){ while(par[x] != x){ par[x] = par[par[x]]; x = par[x]; } return x; }

void popraw(int b){ // aktualizacja drzewa przedziałowego (minimum czasu wypełnienia)
    int i = b + SZ;
    tr[i] = b;
    for(i >>= 1; i >= 1; i >>= 1){ int a = tr[2 * i], c = tr[2 * i + 1]; tr[i] = (klucz[a] <= klucz[c]) ? a : c; }
}

void rosnie(int b){ // b rośnie - wyznacz chwilę wypełnienia
    long long m = min(w[Lb[b] - 1], w[Rb[b]]);
    klucz[b] = t0[b] + (m - lev[b]) * (Rb[b] - Lb[b] + 1) * 2 / rin2[b];
    popraw(b);
}

void dodaj(int b, long long d2, ld t){ // zmiana dopływu rosnącego basenu b w chwili t
    lev[b] += (ld)rin2[b] * (t - t0[b]) / (2 * (Rb[b] - Lb[b] + 1));
    t0[b] = t;
    rin2[b] += d2;
    rosnie(b);
}

vector<int> sciezka;
int cel(int s){ // pierwszy rosnący basen na drodze wody wpływającej do sektora s
    int b = fnd(s);
    sciezka.clear();
    while(st[b] == 1){ sciezka.pb(b); b = fnd(jmp[b]); }
    for(int x : sciezka) jmp[x] = Lb[b];
    return b;
}

ld symulacja(){
    SZ = 1;
    while(SZ < n + 1) SZ *= 2;
    par.resize(n + 1); Lb.resize(n + 1); Rb.resize(n + 1); jmp.assign(n + 1, 0);
    st.assign(n + 1, 0); lev.assign(n + 1, 0); t0.assign(n + 1, 0); rin2.assign(n + 1, 0);
    klucz.assign(SZ, INF); tr.assign(2 * SZ, 0);
    for(int i = 0; i < SZ; i++) tr[SZ + i] = i;
    for(int i = 1; i <= n; i++){
        par[i] = Lb[i] = Rb[i] = i;
        rin2[i] = 2 * k[i];
        klucz[i] = (ld)min(w[i - 1], w[i]) * 2 / rin2[i];
    }
    for(int i = SZ - 1; i >= 1; i--){ int a = tr[2 * i], c = tr[2 * i + 1]; tr[i] = (klucz[a] <= klucz[c]) ? a : c; }
    while(true){
        int b = tr[1];
        ld t = klucz[b];
        long long mm = min(w[Lb[b] - 1], w[Rb[b]]);
        lev[b] = mm; t0[b] = t;
        while(true){ // łączenie z pełnymi sąsiadami na tym samym poziomie
            bool zm = false;
            for(int s = 0; s < 2 && !zm; s++){
                long long tama = (s == 0 ? w[Lb[b] - 1] : w[Rb[b]]);
                if(tama != mm) continue;
                if(s == 0 ? Lb[b] == 1 : Rb[b] == n) return t; // woda wylewa się poza zbiornik
                int N = fnd(s == 0 ? Lb[b] - 1 : Rb[b] + 1);
                if(st[N] != 0 && (long long)lev[N] == mm){
                    if(st[N] == 2){ // N oddawał połowę wody na drugą stronę - cofamy to
                        int o = (s == 0 ? Lb[N] - 1 : Rb[N] + 1);
                        dodaj(cel(o), -rin2[N] / 2, t);
                        rin2[b] += rin2[N] / 2;
                    }
                    par[N] = b;
                    Lb[b] = min(Lb[b], Lb[N]); Rb[b] = max(Rb[b], Rb[N]);
                    zm = true;
                }
            }
            if(!zm) break;
        }
        bool sl = (w[Lb[b] - 1] == mm), sr = (w[Rb[b]] == mm);
        if(!sl && !sr){ rosnie(b); continue; }
        klucz[b] = INF; popraw(b);
        if(sl && sr){ // przelewa się w obie strony po połowie
            st[b] = 2;
            dodaj(cel(Lb[b] - 1), rin2[b] / 2, t);
            dodaj(cel(Rb[b] + 1), rin2[b] / 2, t);
        }
        else{
            st[b] = 1;
            jmp[b] = sl ? Lb[b] - 1 : Rb[b] + 1;
            dodaj(cel(jmp[b]), rin2[b], t);
        }
    }
}

void solve(){
    cin >> n;
    w.resize(n + 1); k.resize(n + 1);
    for(auto &x : w) cin >> x;
    for(int i = 1; i <= n; i++) cin >> k[i];
    vector<long long> s = w;
    sort(s.begin(), s.end());
    if(unique(s.begin(), s.end()) == s.end()){ // tamy parami różne - wzór dokładny
        int P = max_element(w.begin(), w.end()) - w.begin();
        long long best = LLONG_MAX;
        long long C = 0, K = 0, szer = 0, rek = w[0];
        for(int j = 1; j <= P; j++){ // misy od lewej do najwyższej tamy
            K += k[j]; szer++;
            if(w[j] > rek){ C += szer * rek; szer = 0; rek = w[j]; best = min(best, C / K + 1); }
        }
        C = 0; K = 0; szer = 0; rek = w[n];
        for(int j = n - 1; j >= P; j--){ // misy od prawej
            K += k[j + 1]; szer++;
            if(w[j] > rek){ C += szer * rek; szer = 0; rek = w[j]; best = min(best, C / K + 1); }
        }
        cout << best << endl;
        return;
    }
    ld t = symulacja();
    cout << (long long)floorl(t + 1e-9L + t * 1e-15L) + 1 << endl; // pierwsza pełna sekunda po T
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
