// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Mrowka obchodzi niepuste cwiartki kolejno po okregu, zgodnie z zegarem albo przeciwnie. Strona wyjscia
//    z kwadratu wyznacza ostatnia cwiartke, a wiec i kierunek. Stad pole wyjscia jest jednoznaczna funkcja
//    kwadratu, pola wejscia i strony wyjscia: liczymy ja rekurencyjnie.
// 2. Cwiartke calkiem zabroniona pomijamy. Przejscie miedzy cwiartkami to krok na sasiednie pole.
// 3. Kwadratow zawierajacych pola zabronione jest malo (najwyzej 50 na kazdym z 30 poziomow).
// 4. Dla kwadratow bez pol zabronionych wynik zalezy tylko od rozmiaru, wzglednego pola wejscia i strony,
//    wiec zapamietujemy go wspolnie dla wszystkich. Roznych stanow jest wtedy najwyzej okolo tysiaca.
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
const pii NIE = {-1, -1};
const int DX[] = {-1, 0, 1, 0}, DY[] = {0, 1, 0, -1};      // gora, prawo, dol, lewo
const int CX[] = {0, 0, 1, 1}, CY[] = {0, 1, 1, 0};        // cwiartki zgodnie z zegarem
map<array<int, 6>, pii> pam;

// kwadrat 2^k x 2^k z rogiem (X, Y), wejscie w (x, y), wyjscie strona s, zab - pola zabronione w kwadracie
pii idz(int k, int X, int Y, int x, int y, int s, const vector<pii> &zab){
    if(k == 0) return {x, y};
    if(zab.empty() && (X || Y)){            // pelny kwadrat liczymy we wspolrzednych wzglednych
        pii r = idz(k, 0, 0, x - X, y - Y, s, zab);
        return r == NIE ? NIE : pii{r.first + X, r.second + Y};
    }
    array<int, 6> stan = {k * 2 + zab.empty(), X, Y, x, y, s};
    if(pam.count(stan)) return pam[stan];

    int h = 1 << (k - 1), ile = 0, start = 0;
    vector<pii> w[4];                       // pola zabronione w cwiartkach
    bool pusta[4];
    for(int q = 0; q < 4; q++){
        for(auto &[a, b] : zab) if((a - X) / h == CX[q] && (b - Y) / h == CY[q]) w[q].pb({a, b});
        pusta[q] = (long long)w[q].size() == (long long)h * h;
        ile += !pusta[q];
        if((x - X) / h == CX[q] && (y - Y) / h == CY[q]) start = q;
    }

    pii wyn = NIE;
    for(int kier : {1, 3}){
        int ost = (start + (ile - 1) * kier) % 4;
        // ostatnia cwiartka musi dotykac strony s, a wszystkie po drodze musza byc niepuste
        bool ok = ost == s || ost == (s + 1) % 4;
        for(int i = 0; i < ile; i++) ok &= !pusta[(start + i * kier) % 4];
        pii p = {x, y};
        for(int i = 0; i < ile && ok; i++){
            int q = (start + i * kier) % 4, t = s;
            if(i + 1 < ile){                // strona, po ktorej lezy nastepna cwiartka
                int r = (q + kier) % 4;
                for(int j = 0; j < 4; j++) if(CX[r] - CX[q] == DX[j] && CY[r] - CY[q] == DY[j]) t = j;
            }
            p = idz(k - 1, X + CX[q] * h, Y + CY[q] * h, p.first, p.second, t, w[q]);
            if(p == NIE) ok = false;
            else if(i + 1 < ile){
                p.first += DX[t];
                p.second += DY[t];
                if(count(zab.begin(), zab.end(), p)) ok = false;
            }
        }
        if(ok){
            wyn = p;
            break;
        }
    }
    return pam[stan] = wyn;
}

void solve(){
    int n, m;
    cin >> n >> m;
    vector<pii> zab(m);
    for(auto &[a, b] : zab) cin >> a >> b;
    sort(zab.begin(), zab.end());
    zab.erase(unique(zab.begin(), zab.end()), zab.end());
    for(int s = 0; s < 4; s++){
        pii r = idz(n, 0, 0, 0, 0, s, zab);
        if(r == NIE) cout << "NIE" << endl;
        else cout << r.first << ' ' << r.second << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
