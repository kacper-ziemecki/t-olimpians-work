// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy od najstarszego bitu b i zakladamy, ze wyzej wszystkie a[i] maja takie same bity jak m[i].
// 2. Jesli przy bicie b ktores m[i] ma 1, a wybierzemy 0, to nizsze bity a[i] sa dowolne (2^b mozliwosci). Jedna taka liczba wystarczy, zeby na koniec wyrownac xor do 0, wiec pierwsza z nich ma dokladnie 1 mozliwosc.
// 3. Pozostale liczby maja (m[i] mod 2^b) + 1 mozliwosci na nizszych bitach. Liczymy to prostym dp po parzystosci bitu b i po tym, czy jest juz swobodna liczba.
// 4. Dalej (do nizszych bitow) mozna isc tylko, gdy bity b wszystkich m[i] xoruja sie do 0. Na koncu dochodzi jeszcze uklad a = m.
// 5. Od wyniku odejmujemy uklad samych zer.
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

void solve(){
    int n;
    cin >> n;
    vector<ull> m(n);
    for(auto &x : m) cin >> x;
    ull wyn = 0;
    bool rowne = 1; // czy xor wyzszych bitow liczb m jest zerem
    for(int b = 31; b >= 0 && rowne; b--){
        ull d[2][2] = {{1, 0}, {0, 0}}; // d[parzystosc][czy jest swobodna liczba]
        for(ull x : m){
            ull ile = (x & ((1ull << b) - 1)) + 1, e[2][2];
            bool bit = x >> b & 1;
            for(int p = 0; p < 2; p++) for(int s = 0; s < 2; s++) e[p][s] = d[p ^ bit][s] * ile;
            if(bit) for(int p = 0; p < 2; p++) e[p][1] += d[p][0] + (d[p][1] << b);
            memcpy(d, e, sizeof d);
            rowne ^= bit;
        }
        wyn += d[0][1];
    }
    cout << wyn + rowne - 1 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
