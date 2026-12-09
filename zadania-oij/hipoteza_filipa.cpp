// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Hipoteza Filipa (hipoteza) - X OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Kontrprzykład zawsze istnieje: dla m = n + 2 mamy n m + 1 = (n + 1)^2, liczbę złożoną.
    2. Wypisujemy najmniejsze m >= 2 z n m + 1 złożonym (jak w przykładach). Szukamy go od m = 2,
       sprawdzając pierwszość dzieleniem próbnym; m <= n + 2, a w praktyce znajduje się bardzo szybko.
    Złożoność: O(m * sqrt(n m)) na zapytanie.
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

bool pierwsza(long long x){
    if(x < 2) return false;
    for(long long d = 2; d * d <= x; d++) if(x % d == 0) return false;
    return true;
}

void solve(){
    int t;
    cin >> t;
    while(t--){
        long long n;
        cin >> n;
        long long m = 2;
        while(pierwsza(n * m + 1)) m++;
        cout << m << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
