// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Suma ciagu to suma krokow +1/-1, gdzie k-ty krok liczy sie n - k razy. Wagi krokow to n-1, n-2, ..., 1.
// 2. Najwieksza suma to M = n(n-1)/2. Zmiana znaku kroku o wadze w zmniejsza ja o 2w.
// 3. Odpowiedz istnieje, gdy |S| <= M oraz M - S jest parzyste.
// 4. Kazda liczbe od 0 do M da sie zlozyc z roznych wag 1..n-1 zachlannie od najwiekszej, wiec tak wybieramy kroki -1.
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
    long long n, s;
    cin >> n >> s;
    long long m = n * (n - 1) / 2;
    if(abs(s) > m || (m - s) % 2 != 0){
        cout << "NIE" << endl;
        return;
    }
    long long d = (m - s) / 2; // laczna waga krokow -1
    int a = 0;
    cout << a << endl;
    for(int waga = n - 1; waga >= 1; waga--){
        if(d >= waga){
            d -= waga;
            a--;
        }
        else a++;
        cout << a << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
