// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Szukamy permutacji a takiej, ze a^l = b. Cykl dlugosci c*g permutacji a po podniesieniu do potegi l rozpada sie na g cykli dlugosci c, gdy NWD(c*g, l) = g.
// 2. Dla danego c najmniejsze takie g to iloczyn wszystkich czynnikow pierwszych liczby l (z krotnosciami), ktore dziela c. Kazde inne g jest jego wielokrotnoscia.
// 3. Skoro rozwiazanie istnieje, liczba cykli dlugosci c dzieli sie przez g, wiec laczymy je po g kolejnych.
// 4. W cyklu A o dlugosci c*g potega l przenosi A[i] na A[i+l]. Wpisujemy wiec j-ty cykl b na miejsca j, j+l, j+2l, ... modulo c*g.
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

const int N = 1000005;
int b[N], el[N], pocz[N], A[N];

void solve(){
    int n, l, ile = 0, dl = 0;
    cin >> n >> l;
    for(int i = 1; i <= n; i++) cin >> b[i];
    // el - cykle wypisane jeden za drugim, pocz - ich poczatki
    for(int i = 1; i <= n; i++) if(b[i]){
        pocz[ile++] = dl;
        for(int x = i; b[x]; ){
            el[dl++] = x;
            int y = b[x];
            b[x] = 0;
            x = y;
        }
    }
    pocz[ile] = dl;
    auto dlug = [&](int i){return pocz[i + 1] - pocz[i];};
    vector<int> kol(ile);
    iota(kol.begin(), kol.end(), 0);
    sort(kol.begin(), kol.end(), [&](int x, int y){return dlug(x) < dlug(y);});
    // w tablicy b budujemy teraz wynik
    for(int i = 0; i < ile; ){
        int c = dlug(kol[i]), g = 1;
        for(int d; (d = __gcd(c, l / g)) > 1; ) g *= d;
        int L = c * g, krok = l % L;
        for(int j = 0; j < g; j++){
            int x = j;
            for(int s = 0; s < c; s++){
                A[x] = el[pocz[kol[i + j]] + s];
                x += krok;
                if(x >= L) x -= L;
            }
        }
        for(int s = 0; s < L; s++) b[A[s]] = A[s + 1 < L ? s + 1 : 0];
        i += g;
    }
    for(int i = 1; i <= n; i++) cout << b[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
