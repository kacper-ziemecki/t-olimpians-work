// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczba ma do 67 cyfr, wiec trzymamy ja jako napis.
// 2. Juz po pierwszym kroku suma kwadratow cyfr to najwyzej 67 * 81, wiec dalej liczby sa male.
// 3. Symulujemy proces do momentu otrzymania 1 lub 4 (z tresci wiemy, ze to zawsze nastapi).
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
    int t;
    cin >> t;
    while(t--){
        string s;
        cin >> s;
        cout << s;
        while(s != "1" && s != "4"){
            int suma = 0;
            for(char c : s) suma += (c - '0') * (c - '0');
            s = to_string(suma);
            cout << ' ' << s;
        }
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
