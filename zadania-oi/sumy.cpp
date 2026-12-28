// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech m to najmniejszy element A, a d[r] to najmniejsza suma dajaca reszte r modulo m. Liczba b nalezy do zbioru, gdy d[b mod m] <= b.
// 2. Dokladajac element a przechodzimy z reszty r do (r + a) mod m. Reszty dziela sie na NWD(a, m) cykli.
// 3. Na cyklu wystarczy isc w kolko i poprawiac wartosci. Po pelnym okrazeniu idziemy dalej tylko dopoki cos sie poprawia, wiec kazdy element kosztuje O(m), bez kopca.
// 4. Element, ktory jest juz suma mniejszych, mozna pominac.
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

const int INF = 2e9;
int d[50005];

void solve(){
    int n, m, k;
    cin >> n >> m;
    fill(d, d + m, INF);
    d[0] = 0;
    for(int i = 1; i < n; i++){
        int a;
        cin >> a;
        int krok = a % m;
        if(d[krok] <= a) continue;
        for(int s = __gcd(krok, m) - 1; s >= 0; s--){
            int r = s, x = d[s];
            // pierwsze okrazenie
            do{
                r += krok;
                if(r >= m) r -= m;
                x = min(x + a, d[r]);
                d[r] = x;
            }while(r != s);
            // dalej, dopoki sa poprawki
            while(1){
                r += krok;
                if(r >= m) r -= m;
                x += a;
                if(x >= d[r]) break;
                d[r] = x;
            }
        }
    }
    cin >> k;
    while(k--){
        int b;
        cin >> b;
        cout << (d[b % m] <= b ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
