// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przegladamy liczby 1..n i dla kazdej decydujemy, czy ja bierzemy. Nie wolno wziac dwoch kolejnych.
// 2. Sumy wieksze od k sa rownowazne, wiec sume obcinamy do k + 1.
// 3. bez[s], z[s] - liczba zbiorow o sumie s, w ktorych ostatniej liczby nie ma albo jest.
// 4. Wynik moze miec 21 cyfr (liczba Fibonacciego), wiec liczbe trzymamy w dwoch kawalkach po 18 cyfr.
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

const long long B = 1e18;
struct Duza{
    long long g = 0, d = 0;                 // wartosc = g * 10^18 + d
    void operator+=(const Duza &x){
        g += x.g;
        d += x.d;
        if(d >= B){
            d -= B;
            g++;
        }
    }
};

void solve(){
    int n, k;
    cin >> n >> k;
    vector<Duza> bez(k + 2), z(k + 2);
    bez[0].d = 1;
    for(int x = 1; x <= n; x++){
        vector<Duza> bez2 = bez, z2(k + 2);
        for(int s = 0; s <= k + 1; s++){
            bez2[s] += z[s];                        // nie bierzemy x
            z2[min(s + x, k + 1)] += bez[s];        // bierzemy x
        }
        bez = bez2;
        z = z2;
    }
    Duza wyn = bez[k + 1];
    wyn += z[k + 1];
    if(wyn.g) cout << wyn.g << setw(18) << setfill('0');
    cout << wyn.d << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
