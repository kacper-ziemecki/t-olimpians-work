// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Idziemy po wysokosciach h = 1, 2, ... Dopoki jest dobrze, slupy z pretow to dokladnie wysokosci stabilne.
// 2. Jesli h jest stabilna i nie jest suma dwoch mniejszych stabilnych, to pret h jest konieczny.
//    Jesli jest taka suma, to pret h jest zbedny.
// 3. Jesli h nie jest stabilna, a jest suma dwoch mniejszych stabilnych, to zestaw przestaje byc bezpieczny
//    i maksymalna wysokosc komory to najwieksza wysokosc stabilna mniejsza od h. Stanie sie to najpozniej dla podwojonej najwiekszej wysokosci.
// 4. Czy h = x + y dla stabilnych x, y: trzymamy bitset stabilnych i jego odbicie, przesuwamy odbicie
//    i sprawdzamy czesc wspolna.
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

const int N = 20005;
bitset<N> s, odb;           // odb[N - 1 - x] = s[x]

void solve(){
    int n;
    cin >> n;
    while(n--){
        int x;
        cin >> x;
        s[x] = 1;
        odb[N - 1 - x] = 1;
    }
    vector<int> prety;
    int wyn = 0;                // najwieksza dotychczasowa wysokosc stabilna
    for(int h = 1; ; h++){
        // po przesunieciu na pozycji x jest bit s[h - x]
        bool suma = ((odb >> (N - 1 - h)) & s).any();
        if(s[h]) wyn = h;
        if(s[h] && !suma) prety.pb(h);
        if(!s[h] && suma) break;
    }
    cout << wyn << endl;
    for(int x : prety) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
