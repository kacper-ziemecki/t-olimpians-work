// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Diamentowy szyfr (dia) - I OIG, etap III

    Obserwacje:
    1. Przełącznik i daje +3^i (góra), 0 albo -3^i (dół), więc szukamy zapisu hasła
       w zrównoważonym systemie trójkowym (cyfry -1, 0, 1) - jest on jednoznaczny.
    2. Kolejne cyfry: dzielimy liczbę przez 3 z resztą r. r = 0 -> cyfra 0, r = 1 -> cyfra 1
       (góra), r = 2 -> cyfra -1 (dół) i do ilorazu dodajemy 1 (bo x = 3(q + 1) - 1).
    3. Hasło ma do ok. 96 cyfr dziesiętnych, więc dzielenie i dodawanie robimy na napisie
       cyfr (długa arytmetyka).
    Złożoność: O(liczba cyfr^2) na hasło.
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

int dziel3(vector<int> &a){ // a /= 3, zwraca resztę
    vector<int> q;
    int r = 0;
    for(int d : a){
        r = r * 10 + d;
        if(!q.empty() || r / 3 > 0) q.pb(r / 3); // bez zer wiodących
        r %= 3;
    }
    a = q;
    return r;
}

void plus1(vector<int> &a){
    int i = (int)a.size() - 1;
    while(i >= 0 && a[i] == 9) a[i--] = 0;
    if(i >= 0) a[i]++;
    else a.insert(a.begin(), 1);
}

void solve(){
    int t;
    cin >> t;
    while(t--){
        string s;
        cin >> s;
        bool minus = (s[0] == '-');
        vector<int> a;
        for(char c : s) if(isdigit(c)) a.pb(c - '0');
        while(!a.empty() && a[0] == 0) a.erase(a.begin());
        vector<int> gora, dol;
        for(int i = 0; !a.empty(); i++){
            int r = dziel3(a);
            if(r == 1) gora.pb(i);
            if(r == 2){
                dol.pb(i);
                plus1(a);
            }
        }
        if(minus) swap(gora, dol);
        for(auto *v : {&gora, &dol}){
            cout << v->size();
            for(int x : *v) cout << ' ' << x;
            cout << endl;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
