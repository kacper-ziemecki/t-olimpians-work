// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech d(n, k) to liczba ustawien. Dokladamy dziecko n: albo wchodzi do gotowego kolka (n-1 miejsc), albo tworzy kolko z dokladnie l dziecmi: d(n, k) = (n-1) * d(n-1, k) + (n-1)(n-2)...(n-l+1) * d(n-l, k-1).
// 2. 2005 = 5 * 401, wiec liczymy modulo kazda z tych liczb pierwszych p i laczymy wyniki.
// 3. Modulo p wspolczynniki powtarzaja sie co p, a po przekroczeniu wielokrotnosci p sie zeruja. Dlatego dla n = t * p + r wynik to zlozenie t razy bloku p i raz bloku r.
// 4. Blok p dzieci modulo p daje tylko jedno kolko ze wszystkich, na (p-1)! = -1 sposobow (gdy l <= p, inaczej 0).
// 5. Stad d(n, k) = (-1)^t * d(r, k - t) modulo p, a r < 401 liczymy wprost (wzor sprawdzony z dokladnym rachunkiem).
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

int d[405][405];

// wynik modulo pierwsza p
int licz(int n, int k, int l, int p){
    int t = n / p, r = n % p;
    if((l > p && t) || k < t || k - t > r) return 0;
    memset(d, 0, sizeof d);
    d[0][0] = 1;
    for(int i = 1; i <= r; i++){
        int f = 1;
        if(i >= l) for(int j = 1; j < l; j++) f = f * (i - j) % p;
        for(int j = 0; j <= i; j++){
            d[i][j] = (i - 1) * d[i - 1][j] % p;
            if(j && i >= l) d[i][j] = (d[i][j] + f * d[i - l][j - 1]) % p;
        }
    }
    int w = d[r][k - t];
    return t % 2 ? (p - w) % p : w;
}

void solve(){
    int n, k, l;
    cin >> n >> k >> l;
    int a = licz(n, k, l, 5), b = licz(n, k, l, 401);
    while(b % 5 != a) b += 401;
    cout << b << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
