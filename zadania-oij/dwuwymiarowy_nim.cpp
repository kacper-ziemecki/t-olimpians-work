// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Dwuwymiarowy Nim (dwunim) - VII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Z pola (x, y) można przejść do dowolnego pola niższego wiersza albo dowolnego pola na lewo
       w tym samym wierszu - czyli do dowolnej "mniejszej" pozycji w porządku (y, x).
    2. Wartość Grundy'ego pionka to więc liczba porządkowa w * y + x (wiersz 0 to zwykły stos Nima,
       a z wiersza 1 osiągamy wszystkie wartości wiersza 0 itd.).
    3. Suma Nim takich liczb liczy się osobno dla "części w" i części skończonej: XOR wszystkich y
       oraz XOR wszystkich x. Zaczynająca Małgosia przegrywa wtedy i tylko wtedy, gdy oba XOR-y są 0.
    Złożoność: O(N) na przypadek testowy.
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
    int T;
    cin >> T;
    while(T--){
        int n, X = 0, Y = 0;
        cin >> n;
        for(int i = 0; i < n; i++){
            int x, y;
            cin >> x >> y;
            X ^= x; Y ^= y;
        }
        cout << ((X | Y) ? "Malgosia" : "Jas") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
