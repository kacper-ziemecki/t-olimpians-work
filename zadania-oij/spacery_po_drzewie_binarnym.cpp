// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Spacery po drzewie binarnym (spa) - XIV OIJ, II etap (próbne)

    Obserwacje:
    1. Przy takiej numeracji ojcem węzła x jest x / 2 (dzielenie całkowite).
    2. Węzeł o większym numerze jest na tym samym lub głębszym poziomie, więc dopóki A != B,
       przesuwamy większy z nich do ojca i liczymy krok - spotkamy się w najniższym wspólnym przodku.
    3. Liczby <= 10^18 mają głębokość <= 60, więc to najwyżej ~120 kroków na zapytanie.
    Złożoność: O(Q log max(A, B)).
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

void solve(){
    int q;
    cin >> q;
    while(q--){
        long long a, b;
        cin >> a >> b;
        int d = 0;
        while(a != b){
            if(a > b) a /= 2; else b /= 2; // większy numer idzie do ojca
            d++;
        }
        cout << d << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
