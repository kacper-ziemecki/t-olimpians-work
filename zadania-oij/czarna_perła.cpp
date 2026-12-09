// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Czarna perła (czarna) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Każdy ruch usuwa dwie perły różnych kolorów, więc długość n musi być parzysta, a żaden kolor
       nie może wystąpić więcej niż n/2 razy (każdą perłę tego koloru trzeba sparować z inną).
    2. To wystarcza: jeśli najczęstszy kolor ma dokładnie n/2 pereł, usuwamy jego perłę razem z
       sąsiadem innego koloru, a w przeciwnym razie dowolną parę różnych sąsiadów - warunek zostaje
       zachowany (sprawdzone też brutem). Czarna perła X to po prostu kolor występujący raz.
    Złożoność: O(suma długości).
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
        string s;
        cin >> s;
        int n = s.size();
        int cnt[256] = {0};
        for(char c : s) cnt[(unsigned char)c]++;
        int mx = *max_element(cnt, cnt + 256); // najczęstszy kolor
        cout << (n % 2 == 0 && 2 * mx <= n ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
